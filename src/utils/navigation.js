// Lets code outside the component tree (the API client) trigger a real SPA
// navigation instead of a hard reload. App.jsx registers the router's
// navigate function once, on mount.
let navigateFn = null;

export function setNavigator(fn) {
  navigateFn = fn;
}

export function redirectTo(path, options) {
  if (navigateFn) {
    navigateFn(path, options);
  } else {
    window.location.href = path;
  }
}
