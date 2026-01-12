// Content script - runs directly on sprints.zoho.in pages
// This has access to the page's cookies and session

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'fetchTasks') {
    fetchTasksFromPage(request.url)
      .then(sendResponse)
      .catch((error) => sendResponse({ error: error.message }));
    return true; // Keep message channel open for async response
  }
});

async function fetchTasksFromPage(url) {
  try {
    console.log('Content script fetching:', url);

    // Get CSRF token from cookie
    const csrfToken =
      document.cookie
        .split('; ')
        .find((row) => row.startsWith('CSRF_TOKEN='))
        ?.split('=')[1] || '';

    // Try to get Zoho-specific values from the page's global variables or sessionStorage
    let sessionId = '';
    let source = '';

    // Try to extract from window object if available
    if (window.ZS_GLOBAL_OBJ) {
      sessionId = window.ZS_GLOBAL_OBJ.sessionId || '';
      source = window.ZS_GLOBAL_OBJ.source || '';
    }

    // If not found, try sessionStorage
    if (!sessionId) {
      sessionId = sessionStorage.getItem('x-za-sessionid') || '';
    }
    if (!source) {
      source = sessionStorage.getItem('x-za-source') || '';
    }

    console.log('CSRF Token:', csrfToken);
    console.log('Session ID:', sessionId);
    console.log('Source:', source);

    const headers = {
      Accept: '*/*',
      'X-Requested-With': 'XMLHttpRequest',
      'x-za-ui-version': 'v2',
      'x-za-reqsize': 'large',
    };

    // Add CSRF token with zscp= prefix
    if (csrfToken) {
      headers['x-zcsrf-token'] = `zscp=${csrfToken}`;
    }

    // Add session ID if available
    if (sessionId) {
      headers['x-za-sessionid'] = sessionId;
    }

    // Add source if available
    if (source) {
      headers['x-za-source'] = source;
    }

    console.log('Request headers:', headers);

    const response = await fetch(url, {
      method: 'GET',
      credentials: 'same-origin',
      headers: headers,
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      throw new Error(
        `HTTP error! status: ${response.status}, body: ${errorText}`
      );
    }

    const data = await response.json();
    console.log('Success! Got data:', data);

    return { success: true, data };
  } catch (error) {
    console.error('Content script fetch error:', error);
    throw error;
  }
}
