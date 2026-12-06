# Daylist — To-do list

A clean, responsive to-do list application. Tasks are stored in your browser with `localStorage`, so they remain available after refreshing or reopening the page on the same device and browser.

## Features

- Add and delete tasks
- Mark tasks as complete or active
- Filter the list by all, to-do, or completed
- Clear all completed tasks at once
- Automatically save changes in browser storage
- Accessible controls, live announcements, and keyboard focus styles
- Responsive layout with no build tools or dependencies

## Run locally

Open `index.html` in a modern browser. For local storage to work consistently, you can also serve the files with any static web server, for example:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Publish with GitHub Pages

In the repository settings, enable GitHub Pages for the `main` branch and the root folder. The app will be served from `index.html`.

## Storage and privacy

Tasks are saved under the `daylist.tasks.v1` key in this browser's local storage. They are not sent to a server. Clearing browser data or switching browsers/devices will remove or not include these tasks.
