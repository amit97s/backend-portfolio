import { Contact } from '../models/Contact.js';

/**
 * Save a new contact form submission.
 */
export async function submitContact(req, res, next) {
  try {
    const { name, email, subject, message } = req.body;
    const contact = await Contact.create({ name, email, subject, message });
    res.status(201).json({
      success: true,
      message: 'Message received',
      data: contact,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * List all contact messages (newest first).
 */
export async function getContacts(_req, res, next) {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json({ success: true, count: contacts.length, data: contacts });
  } catch (err) {
    next(err);
  }
}
