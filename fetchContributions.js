require('dotenv').config();
const axios = require('axios');
const fs = require('fs');

const GITLAB_TOKEN = process.env.GITLAB_TOKEN;
const GITLAB_URL = process.env.GITLAB_URL || 'https://gitlab.com';

async function fetchAllEvents(userId) {
  const events = [];
  let page = 1;
  let hasMore = true;

  console.log('Fetching contribution events...');

  while (hasMore) {
    try {
      const response = await axios.get(`${GITLAB_URL}/api/v4/users/${userId}/events`, {
        headers: {
          'PRIVATE-TOKEN': GITLAB_TOKEN
        },
        params: {
          per_page: 100,
          page: page
        }
      });

      if (response.data.length === 0) {
        hasMore = false;
      } else {
        events.push(...response.data);
        console.log(`Fetched page ${page} - ${response.data.length} events`);
        page++;
      }
    } catch (error) {
      console.error(`Error fetching events: ${error.message}`);
      hasMore = false;
    }
  }

  return events;
}

async function fetchUserProjects() {
  const projects = [];
  let page = 1;
  let hasMore = true;

  console.log('Fetching user projects...');

  while (hasMore) {
    try {
      const response = await axios.get(`${GITLAB_URL}/api/v4/projects`, {
        headers: {
          'PRIVATE-TOKEN': GITLAB_TOKEN
        },
        params: {
          membership: true,
          per_page: 100,
          page: page
        }
      });

      if (response.data.length === 0) {
        hasMore = false;
      } else {
        projects.push(...response.data);
        console.log(`Fetched page ${page} - ${response.data.length} projects`);
        page++;
      }
    } catch (error) {
      console.error(`Error fetching projects: ${error.message}`);
      hasMore = false;
    }
  }

  return projects;
}

async function fetchCurrentUser() {
  try {
    const response = await axios.get(`${GITLAB_URL}/api/v4/user`, {
      headers: {
        'PRIVATE-TOKEN': GITLAB_TOKEN
      }
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching current user: ${error.message}`);
    throw error;
  }
}

async function main() {
  try {
    if (!GITLAB_TOKEN) {
      console.error('Error: GITLAB_TOKEN not found in .env file');
      process.exit(1);
    }

    console.log('Fetching current user...');
    const currentUser = await fetchCurrentUser();
    console.log(`Logged in as: ${currentUser.username} (${currentUser.name})`);

    const events = await fetchAllEvents(currentUser.id);
    const projects = await fetchUserProjects();

    // Process events by date and repository
    const contributionsByDate = {};
    const contributionsByRepo = {};

    events.forEach(event => {
      const date = event.created_at.split('T')[0];
      const projectName = event.project_id ?
        (projects.find(p => p.id === event.project_id)?.path_with_namespace || `project-${event.project_id}`) :
        'no-project';

      // By date
      if (!contributionsByDate[date]) {
        contributionsByDate[date] = {
          count: 0,
          events: []
        };
      }
      contributionsByDate[date].count++;
      contributionsByDate[date].events.push({
        action: event.action_name,
        project: projectName,
        target_type: event.target_type,
        target_title: event.target_title
      });

      // By repository
      if (!contributionsByRepo[projectName]) {
        contributionsByRepo[projectName] = {
          count: 0,
          dates: {}
        };
      }
      contributionsByRepo[projectName].count++;

      if (!contributionsByRepo[projectName].dates[date]) {
        contributionsByRepo[projectName].dates[date] = {
          count: 0,
          events: []
        };
      }
      contributionsByRepo[projectName].dates[date].count++;
      contributionsByRepo[projectName].dates[date].events.push({
        action: event.action_name,
        target_type: event.target_type,
        target_title: event.target_title
      });
    });

    const contributionData = {
      user: {
        id: currentUser.id,
        username: currentUser.username,
        name: currentUser.name
      },
      fetchedAt: new Date().toISOString(),
      totalEvents: events.length,
      totalProjects: Object.keys(contributionsByRepo).length,
      byDate: contributionsByDate,
      byRepository: contributionsByRepo,
      rawEvents: events,
      projects: projects.map(p => ({
        id: p.id,
        name: p.name,
        path_with_namespace: p.path_with_namespace,
        web_url: p.web_url
      }))
    };

    fs.writeFileSync('contributions.json', JSON.stringify(contributionData, null, 2));
    console.log(`\nSuccess! Saved ${events.length} events to contributions.json`);
    console.log(`Date range: ${Object.keys(contributionsByDate).sort()[0]} to ${Object.keys(contributionsByDate).sort().reverse()[0]}`);
    console.log(`Repositories: ${Object.keys(contributionsByRepo).length}`);

  } catch (error) {
    console.error('Fatal error:', error.message);
    process.exit(1);
  }
}

main();
