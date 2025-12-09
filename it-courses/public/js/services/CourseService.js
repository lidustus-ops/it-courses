class CourseService {
  constructor() {
    this.cacheTTL = 5 * 60 * 1000; // 5 minutes
  }

  async getAllCourses(filters = {}) {
    const cacheKey = `courses:all:${JSON.stringify(filters)}`;

    const cached = window.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      let courses = await window.httpClient.get('/courses');

      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        courses = courses.filter(course => 
          course.title.toLowerCase().includes(searchTerm) ||
          course.description.toLowerCase().includes(searchTerm)
        );
      }

      if (filters.category) {
        courses = courses.filter(course => course.category === filters.category);
      }

      if (filters.sort) {
        courses = this.sortCourses(courses, filters.sort);
      }

      window.cache.set(cacheKey, courses, this.cacheTTL);
      
      return courses;
    } catch (error) {
      console.error('Error fetching courses:', error);
      throw error;
    }
  }

  async getCourseById(id) {
    const cacheKey = `course:${id}`;

    const cached = window.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const course = await window.httpClient.get(`/courses/${id}`);

      window.cache.set(cacheKey, course, this.cacheTTL);
      
      return course;
    } catch (error) {
      console.error('Error fetching course:', error);
      throw error;
    }
  }

  sortCourses(courses, sortBy) {
    const sorted = [...courses];
    
    switch (sortBy) {
      case 'title':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'price':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'duration':
        sorted.sort((a, b) => {
          const aDuration = parseInt(a.duration);
          const bDuration = parseInt(b.duration);
          return aDuration - bDuration;
        });
        break;
      default:
        break;
    }
    
    return sorted;
  }

  clearCache() {
    const keys = Array.from(window.cache.memoryCache.keys());
    keys.forEach(key => {
      if (key.startsWith('course')) {
        window.cache.remove(key);
      }
    });
  }
}

const courseService = new CourseService();
window.courseService = courseService;

