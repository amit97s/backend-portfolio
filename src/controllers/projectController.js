import fs from 'node:fs/promises';
import path from 'node:path';
import { PROJECT_UPLOADS_DIR } from '../middleware/uploadMiddleware.js';
import { Project } from '../models/Project.js';

function parseTechStack(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return [];
  }

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // Fall back to comma-separated parsing below.
    }
  }

  return trimmed
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildProjectPayload(req) {
  const payload = {};
  const stringFields = ['title', 'description', 'link', 'githubUrl', 'liveUrl'];

  for (const field of stringFields) {
    if (req.body[field] !== undefined) {
      payload[field] = req.body[field];
    }
  }

  if (req.body.techStack !== undefined) {
    payload.techStack = parseTechStack(req.body.techStack);
  }

  if (req.body.featured !== undefined) {
    payload.featured =
      req.body.featured === true || req.body.featured === 'true';
  }

  if (req.file) {
    if (req.file.buffer) {
      payload.imageUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      payload.imageFile = '';
    } else {
      payload.imageUrl = `/uploads/projects/${req.file.filename}`;
      payload.imageFile = req.file.filename;
    }
  } else if (req.body.imageUrl !== undefined || typeof req.body.image === 'string') {
    payload.imageUrl = req.body.imageUrl ?? req.body.image;
    payload.imageFile = '';
  }

  return payload;
}

async function removeUploadedFile(filename) {
  if (!filename) {
    return;
  }
  const safePath = path.join(PROJECT_UPLOADS_DIR, path.basename(filename));
  try {
    await fs.unlink(safePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error(`Failed to remove uploaded file ${safePath}:`, err.message);
    }
  }
}

/**
 * List all portfolio projects, optionally filtered by ?featured=true.
 */
export async function getProjects(req, res, next) {
  try {
    const filter = {};
    if (req.query.featured === 'true') {
      filter.featured = true;
    }

    const projects = await Project.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: projects.length, data: projects });
  } catch (err) {
    next(err);
  }
}

/**
 * Get a single portfolio project by ID.
 */
export async function getProjectById(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      const err = new Error('Project not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

/**
 * Create a new portfolio project (supports uploaded image file or imageUrl, plus link).
 */
export async function createProject(req, res, next) {
  try {
    const payload = buildProjectPayload(req);
    const project = await Project.create(payload);
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    if (req.file) {
      await removeUploadedFile(req.file.filename);
    }
    next(err);
  }
}

/**
 * Update an existing portfolio project by ID.
 */
export async function updateProject(req, res, next) {
  try {
    const existing = await Project.findById(req.params.id);
    if (!existing) {
      if (req.file) {
        await removeUploadedFile(req.file.filename);
      }
      const err = new Error('Project not found');
      err.statusCode = 404;
      return next(err);
    }

    const oldImageFile = existing.imageFile;
    const payload = buildProjectPayload(req);

    const project = await Project.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (
      oldImageFile &&
      payload.imageFile !== undefined &&
      payload.imageFile !== oldImageFile
    ) {
      await removeUploadedFile(oldImageFile);
    }

    res.json({ success: true, data: project });
  } catch (err) {
    if (req.file) {
      await removeUploadedFile(req.file.filename);
    }
    next(err);
  }
}

/**
 * Delete a portfolio project by ID.
 */
export async function deleteProject(req, res, next) {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      const err = new Error('Project not found');
      err.statusCode = 404;
      return next(err);
    }

    await removeUploadedFile(project.imageFile);
    res.json({ success: true, message: 'Project deleted' });
  } catch (err) {
    next(err);
  }
}
