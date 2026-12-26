import pool from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getUserSettings = asyncHandler(async (req, res) => {
  const [settings] = await pool.query(
    `
      SELECT
        compact_mode,
        email_notifications,
        ticket_notifications
      FROM user_settings
      WHERE user_id = ?
      LIMIT 1
    `,
    [req.user.id],
  );

  if (settings.length === 0) {
    return res.status(200).json({
      success: true,
      settings: {
        compactMode: false,
        emailNotifications: true,
        ticketNotifications: true,
      },
    });
  }

  const userSettings = settings[0];

  res.status(200).json({
    success: true,
    settings: {
      compactMode: Boolean(userSettings.compact_mode),
      emailNotifications: Boolean(userSettings.email_notifications),
      ticketNotifications: Boolean(userSettings.ticket_notifications),
    },
  });
});

export const updateUserSettings = asyncHandler(async (req, res) => {
  const { compactMode, emailNotifications, ticketNotifications } = req.body;

  await pool.query(
    `
        INSERT INTO user_settings (
          user_id,
          compact_mode,
          email_notifications,
          ticket_notifications
        )
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          compact_mode = VALUES(compact_mode),
          email_notifications = VALUES(email_notifications),
          ticket_notifications = VALUES(ticket_notifications)
      `,
    [
      req.user.id,
      compactMode ? 1 : 0,
      emailNotifications ? 1 : 0,
      ticketNotifications ? 1 : 0,
    ],
  );

  res.status(200).json({
    success: true,
    message: "Preferences updated successfully.",
    settings: {
      compactMode: Boolean(compactMode),
      emailNotifications: Boolean(emailNotifications),
      ticketNotifications: Boolean(ticketNotifications),
    },
  });
});
