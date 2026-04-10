import { validate as validateUUID } from 'uuid';

export class Validators {
  static isValidUUID(id: string): boolean {
    return validateUUID(id);
  }

  static validateCreatePost(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.username || typeof data.username !== 'string' || data.username.trim().length === 0) {
      errors.push('Username is required and must be a non-empty string');
    }

    if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
      errors.push('Title is required and must be a non-empty string');
    }

    if (!data.content || typeof data.content !== 'string' || data.content.trim().length === 0) {
      errors.push('Content is required and must be a non-empty string');
    }

    if (data.username && data.username.length > 255) {
      errors.push('Username must not exceed 255 characters');
    }

    if (data.title && data.title.length > 255) {
      errors.push('Title must not exceed 255 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateUpdatePost(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.title && !data.content) {
      errors.push('At least one field (title or content) is required for update');
    }

    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.trim().length === 0)) {
      errors.push('Title must be a non-empty string');
    }

    if (data.content !== undefined && (typeof data.content !== 'string' || data.content.trim().length === 0)) {
      errors.push('Content must be a non-empty string');
    }

    if (data.title && data.title.length > 255) {
      errors.push('Title must not exceed 255 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateCreateComment(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.postId || typeof data.postId !== 'string') {
      errors.push('PostId is required and must be a string');
    } else if (!this.isValidUUID(data.postId)) {
      errors.push('Invalid postId UUID format');
    }

    if (!data.userName || typeof data.userName !== 'string' || data.userName.trim().length === 0) {
      errors.push('UserName is required and must be a non-empty string');
    }

    if (!data.content || typeof data.content !== 'string' || data.content.trim().length === 0) {
      errors.push('Content is required and must be a non-empty string');
    }

    if (data.userName && data.userName.length > 100) {
      errors.push('UserName must not exceed 100 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateUpdateComment(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.content || typeof data.content !== 'string' || data.content.trim().length === 0) {
      errors.push('Content is required and must be a non-empty string');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}