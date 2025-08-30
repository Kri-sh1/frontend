import { VALIDATION_RULES } from './constants';

// Basic validation functions
export const isRequired = (value) => {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return value !== null && value !== undefined && value !== '';
};

export const isEmail = (email) => {
  if (!email) return false;
  return VALIDATION_RULES.EMAIL_REGEX.test(email.trim().toLowerCase());
};

export const isPhone = (phone) => {
  if (!phone) return false;
  return VALIDATION_RULES.PHONE_REGEX.test(phone.trim());
};

export const isMinLength = (value, minLength) => {
  if (!value) return false;
  return value.toString().length >= minLength;
};

export const isMaxLength = (value, maxLength) => {
  if (!value) return true; // Allow empty values
  return value.toString().length <= maxLength;
};

export const isNumeric = (value) => {
  return !isNaN(parseFloat(value)) && isFinite(value);
};

export const isInteger = (value) => {
  return Number.isInteger(Number(value));
};

export const isPositive = (value) => {
  return isNumeric(value) && Number(value) > 0;
};

export const isInRange = (value, min, max) => {
  const num = Number(value);
  return isNumeric(value) && num >= min && num <= max;
};

export const isUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const isDateString = (dateString) => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

export const isFutureDate = (dateString) => {
  if (!isDateString(dateString)) return false;
  const date = new Date(dateString);
  return date > new Date();
};

export const isPastDate = (dateString) => {
  if (!isDateString(dateString)) return false;
  const date = new Date(dateString);
  return date < new Date();
};

// Coordinate validation
export const isValidLatitude = (lat) => {
  return isNumeric(lat) && lat >= -90 && lat <= 90;
};

export const isValidLongitude = (lng) => {
  return isNumeric(lng) && lng >= -180 && lng <= 180;
};

export const isValidCoordinate = (lat, lng) => {
  return isValidLatitude(lat) && isValidLongitude(lng);
};

// Task validation
export const validateTask = (task) => {
  const errors = {};

  // Title validation
  if (!isRequired(task.title)) {
    errors.title = 'Task title is required';
  } else if (!isMaxLength(task.title, VALIDATION_RULES.TASK_TITLE_MAX_LENGTH)) {
    errors.title = `Title must be less than ${VALIDATION_RULES.TASK_TITLE_MAX_LENGTH} characters`;
  }

  // Description validation
  if (task.description && !isMaxLength(task.description, VALIDATION_RULES.TASK_DESCRIPTION_MAX_LENGTH)) {
    errors.description = `Description must be less than ${VALIDATION_RULES.TASK_DESCRIPTION_MAX_LENGTH} characters`;
  }

  // Priority validation
  if (task.priority && !['low', 'medium', 'high'].includes(task.priority)) {
    errors.priority = 'Invalid priority level';
  }

  // Due date validation
  if (task.dueDate && !isDateString(task.dueDate)) {
    errors.dueDate = 'Invalid due date format';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Geofence validation
export const validateGeofence = (geofence) => {
  const errors = {};

  // Name validation
  if (!isRequired(geofence.name)) {
    errors.name = 'Geofence name is required';
  } else if (!isMaxLength(geofence.name, VALIDATION_RULES.GEOFENCE_NAME_MAX_LENGTH)) {
    errors.name = `Name must be less than ${VALIDATION_RULES.GEOFENCE_NAME_MAX_LENGTH} characters`;
  }

  // Location validation
  if (!isValidLatitude(geofence.latitude)) {
    errors.latitude = 'Invalid latitude';
  }

  if (!isValidLongitude(geofence.longitude)) {
    errors.longitude = 'Invalid longitude';
  }

  // Radius validation
  if (!isPositive(geofence.radius)) {
    errors.radius = 'Radius must be a positive number';
  } else if (!isInRange(geofence.radius, 10, 1000)) {
    errors.radius = 'Radius must be between 10 and 1000 meters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// User validation
export const validateUser = (user) => {
  const errors = {};

  // Username validation
  if (!isRequired(user.username)) {
    errors.username = 'Username is required';
  } else if (!isMinLength(user.username, VALIDATION_RULES.USERNAME_MIN_LENGTH)) {
    errors.username = `Username must be at least ${VALIDATION_RULES.USERNAME_MIN_LENGTH} characters`;
  } else if (!isMaxLength(user.username, VALIDATION_RULES.USERNAME_MAX_LENGTH)) {
    errors.username = `Username must be less than ${VALIDATION_RULES.USERNAME_MAX_LENGTH} characters`;
  }

  // Email validation
  if (!isRequired(user.email)) {
    errors.email = 'Email is required';
  } else if (!isEmail(user.email)) {
    errors.email = 'Invalid email format';
  }

  // Phone validation (optional)
  if (user.phone && !isPhone(user.phone)) {
    errors.phone = 'Invalid phone number format';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Password validation
export const validatePassword = (password) => {
  const errors = {};

  if (!isRequired(password)) {
    errors.password = 'Password is required';
    return { isValid: false, errors };
  }

  if (!isMinLength(password, VALIDATION_RULES.PASSWORD_MIN_LENGTH)) {
    errors.password = `Password must be at least ${VALIDATION_RULES.PASSWORD_MIN_LENGTH} characters`;
  }

  // Additional password strength checks
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const strength = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar].filter(Boolean).length;

  if (strength < 2) {
    errors.password = 'Password must contain at least 2 of: uppercase, lowercase, numbers, special characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    strength: strength,
  };
};

// Schedule validation
export const validateSchedule = (schedule) => {
  const errors = {};

  // Title validation
  if (!isRequired(schedule.title)) {
    errors.title = 'Schedule title is required';
  }

  // Date validation
  if (!isRequired(schedule.date)) {
    errors.date = 'Date is required';
  } else if (!isDateString(schedule.date)) {
    errors.date = 'Invalid date format';
  }

  // Time validation
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  
  if (!isRequired(schedule.startTime)) {
    errors.startTime = 'Start time is required';
  } else if (!timeRegex.test(schedule.startTime)) {
    errors.startTime = 'Invalid time format (HH:MM)';
  }

  if (!isRequired(schedule.endTime)) {
    errors.endTime = 'End time is required';
  } else if (!timeRegex.test(schedule.endTime)) {
    errors.endTime = 'Invalid time format (HH:MM)';
  }

  // Check if end time is after start time
  if (schedule.startTime && schedule.endTime && timeRegex.test(schedule.startTime) && timeRegex.test(schedule.endTime)) {
    const [startHour, startMin] = schedule.startTime.split(':').map(Number);
    const [endHour, endMin] = schedule.endTime.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    
    if (endMinutes <= startMinutes) {
      errors.endTime = 'End time must be after start time';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Emergency contact validation
export const validateEmergencyContact = (contact) => {
  const errors = {};

  // Name validation
  if (!isRequired(contact.name)) {
    errors.name = 'Contact name is required';
  }

  // Phone validation
  if (!isRequired(contact.phone)) {
    errors.phone = 'Phone number is required';
  } else if (!isPhone(contact.phone)) {
    errors.phone = 'Invalid phone number format';
  }

  // Relationship validation (optional)
  if (contact.relationship && !isMaxLength(contact.relationship, 50)) {
    errors.relationship = 'Relationship must be less than 50 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Form validation helper
export const validateForm = (formData, validationRules) => {
  const errors = {};

  Object.keys(validationRules).forEach(field => {
    const rules = validationRules[field];
    const value = formData[field];

    rules.forEach(rule => {
      if (errors[field]) return; // Skip if field already has error

      switch (rule.type) {
        case 'required':
          if (!isRequired(value)) {
            errors[field] = rule.message || `${field} is required`;
          }
          break;

        case 'email':
          if (value && !isEmail(value)) {
            errors[field] = rule.message || 'Invalid email format';
          }
          break;

        case 'phone':
          if (value && !isPhone(value)) {
            errors[field] = rule.message || 'Invalid phone number format';
          }
          break;

        case 'minLength':
          if (value && !isMinLength(value, rule.value)) {
            errors[field] = rule.message || `Minimum length is ${rule.value}`;
          }
          break;

        case 'maxLength':
          if (value && !isMaxLength(value, rule.value)) {
            errors[field] = rule.message || `Maximum length is ${rule.value}`;
          }
          break;

        case 'numeric':
          if (value && !isNumeric(value)) {
            errors[field] = rule.message || 'Must be a number';
          }
          break;

        case 'positive':
          if (value && !isPositive(value)) {
            errors[field] = rule.message || 'Must be a positive number';
          }
          break;

        case 'range':
          if (value && !isInRange(value, rule.min, rule.max)) {
            errors[field] = rule.message || `Must be between ${rule.min} and ${rule.max}`;
          }
          break;

        case 'custom':
          if (rule.validator && !rule.validator(value, formData)) {
            errors[field] = rule.message || 'Invalid value';
          }
          break;

        default:
          break;
      }
    });
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Real-time validation helper
export const createValidator = (validationRules) => {
  return (formData) => validateForm(formData, validationRules);
};

// Field-specific validation
export const validateField = (value, rules) => {
  for (const rule of rules) {
    switch (rule.type) {
      case 'required':
        if (!isRequired(value)) {
          return rule.message || 'This field is required';
        }
        break;

      case 'email':
        if (value && !isEmail(value)) {
          return rule.message || 'Invalid email format';
        }
        break;

      case 'minLength':
        if (value && !isMinLength(value, rule.value)) {
          return rule.message || `Minimum length is ${rule.value}`;
        }
        break;

      case 'maxLength':
        if (value && !isMaxLength(value, rule.value)) {
          return rule.message || `Maximum length is ${rule.value}`;
        }
        break;

      default:
        break;
    }
  }
  return null; // No errors
};

export default {
  isRequired,
  isEmail,
  isPhone,
  isMinLength,
  isMaxLength,
  isNumeric,
  isInteger,
  isPositive,
  isInRange,
  isUrl,
  isDateString,
  isFutureDate,
  isPastDate,
  isValidLatitude,
  isValidLongitude,
  isValidCoordinate,
  validateTask,
  validateGeofence,
  validateUser,
  validatePassword,
  validateSchedule,
  validateEmergencyContact,
  validateForm,
  createValidator,
  validateField,
};
