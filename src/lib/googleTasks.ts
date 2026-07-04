export interface GoogleTask {
  id: string;
  title: string;
  status: 'needsAction' | 'completed';
  notes?: string;
  due?: string;
}

export interface GoogleTaskList {
  id: string;
  title: string;
}

/**
 * Perform a fetch request to Google Tasks API with Bearer token
 */
async function tasksFetch(endpoint: string, options: RequestInit = {}): Promise<any> {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const url = `https://tasks.googleapis.com/v1${endpoint}`;
  const response = await fetch(url, { ...options, headers });

  if (!response.ok) {
    let errorMsg = `Google Tasks API error: ${response.statusText}`;
    try {
      const errBody = await response.json();
      if (errBody?.error?.message) {
        errorMsg = errBody.error.message;
      }
    } catch {}
    throw new Error(errorMsg);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

/**
 * Finds or creates the default task list for habits
 */
export async function getOrCreateHabitTaskList(accessToken: string): Promise<string> {
  const headers = { Authorization: `Bearer ${accessToken}` };
  
  // 1. Fetch existing task lists
  const data = await tasksFetch('/users/@me/lists', { headers });
  const lists: GoogleTaskList[] = data.items || [];
  
  const targetListName = 'Habit Tracker App 📊';
  const existingList = lists.find((l) => l.title === targetListName);
  if (existingList) {
    return existingList.id;
  }
  
  // 2. Create list if not exists
  const newList = await tasksFetch('/users/@me/lists', {
    method: 'POST',
    headers,
    body: JSON.stringify({ title: targetListName }),
  });
  
  return newList.id;
}

/**
 * Creates a task in Google Tasks
 */
export async function createGoogleTask(
  accessToken: string,
  listId: string,
  title: string,
  dateStr: string,
  isCompleted: boolean
): Promise<string> {
  const headers = { Authorization: `Bearer ${accessToken}` };
  
  // Convert dateStr (YYYY-MM-DD) to Google Task due date format (RFC 3339 timestamp)
  // Google Tasks API expectations: YYYY-MM-DDT00:00:00.000Z
  const dueTimestamp = `${dateStr}T00:00:00.000Z`;

  const body = {
    title,
    notes: `Habit tracked automatically on ${dateStr}`,
    status: isCompleted ? 'completed' : 'needsAction',
    due: dueTimestamp,
  };

  const task = await tasksFetch(`/lists/${listId}/tasks`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  return task.id;
}

/**
 * Updates an existing task's title and/or status
 */
export async function updateGoogleTask(
  accessToken: string,
  listId: string,
  taskId: string,
  title: string,
  isCompleted: boolean
): Promise<void> {
  const headers = { Authorization: `Bearer ${accessToken}` };
  
  const body = {
    id: taskId,
    title,
    status: isCompleted ? 'completed' : 'needsAction',
    // When updating completed tasks, Google Tasks sometimes requires completed: timestamp
    completed: isCompleted ? new Date().toISOString() : null,
  };

  await tasksFetch(`/lists/${listId}/tasks/${taskId}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(body),
  });
}

/**
 * Deletes a task
 */
export async function deleteGoogleTask(
  accessToken: string,
  listId: string,
  taskId: string
): Promise<void> {
  const headers = { Authorization: `Bearer ${accessToken}` };
  await tasksFetch(`/lists/${listId}/tasks/${taskId}`, {
    method: 'DELETE',
    headers,
  });
}
