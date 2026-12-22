import * as authService from '../services/authService.js';
import { sendSuccess } from '../utils/response.js';

export async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.validatedBody);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Account created successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.validatedBody);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Signed in successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(_req, res) {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Signed out successfully.',
    data: null,
  });
}

export async function me(req, res, next) {
  try {
    const user = await authService.getUserProfile(req.user._id);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Profile retrieved.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}
