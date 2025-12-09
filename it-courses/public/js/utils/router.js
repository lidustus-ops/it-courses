class Router {
  constructor() {
    this.routes = new Map();
    this.currentRoute = null;
    this.init();
  }

  init() {
    window.addEventListener('hashchange', () => this.handleRoute());

    this.handleRoute();
  }

  route(path, handler) {
    this.routes.set(path, handler);
  }

  handleRoute() {
    const hash = window.location.hash.slice(1) || '/';
    const [path, ...params] = hash.split('/');
    const routePath = `/${path}`;

    let handler = this.routes.get(routePath);

    if (!handler) {
      for (const [route, routeHandler] of this.routes.entries()) {
        const pattern = this.matchPattern(route, routePath);
        if (pattern) {
          handler = routeHandler;
          params.push(...pattern.params);
          break;
        }
      }
    }

    if (handler) {
      this.currentRoute = { path: routePath, params };
      handler(...params);
    } else {
      console.warn(`No route found for: ${routePath}`);
    }
  }

  matchPattern(pattern, path) {
    const patternParts = pattern.split('/');
    const pathParts = path.split('/');

    if (patternParts.length !== pathParts.length) {
      return null;
    }

    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(':')) {
        const paramName = patternParts[i].slice(1);
        params[paramName] = pathParts[i];
      } else if (patternParts[i] !== pathParts[i]) {
        return null;
      }
    }

    return { params: Object.values(params) };
  }

  navigate(path) {
    window.location.hash = path;
  }

  getCurrentRoute() {
    return this.currentRoute;
  }

  getQueryParams() {
    const params = new URLSearchParams(window.location.search);
    const result = {};
    for (const [key, value] of params.entries()) {
      result[key] = value;
    }
    return result;
  }

  updateState(path, replace = false) {
    if (replace) {
      window.history.replaceState(null, '', `#${path}`);
    } else {
      window.location.hash = path;
    }
  }
}

const router = new Router();
window.router = router;

