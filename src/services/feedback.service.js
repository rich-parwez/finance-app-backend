import nodemailer from "nodemailer";

const escapeHtml = (value) =>
    String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

const sendFeedbackEmail = async ({ category, message, email, page }) => {
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const receiver = process.env.FEEDBACK_RECEIVER_EMAIL || user;

    if (!user || !pass || !receiver) {
        const error = new Error("Email service is not configured on the server");
        error.statusCode = 500;
        throw error;
    }

    const labelMap = {
        suggestion: "Feature / UI Suggestion",
        bug: "Bug Report",
        data: "Market Data Issue",
        other: "General Feedback"
    };

    const topicLabel = labelMap[category] || "General Feedback";

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user,
            pass
        }
    });

    const mailOptions = {
        from: `"Tickr Feedback" <${user}>`,
        to: receiver,
        ...(email ? { replyTo: email } : {}),
        subject: `[Tickr Feedback] ${topicLabel}`,
        text: [
            `Topic: ${topicLabel}`,
            `From: ${email || "Anonymous"}`,
            `Page: #/${page || "unknown"}`,
            `Time: ${new Date().toISOString()}`,
            "",
            "Message:",
            message
        ].join("\n"),
        html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px; color: #0f172a;">
                <h2 style="margin: 0 0 12px; font-size: 18px; color: #2563eb;">Tickr — ${escapeHtml(topicLabel)}</h2>
                <table style="width: 100%; font-size: 13px; color: #475569; margin-bottom: 16px; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 4px 0; width: 80px;"><strong>From:</strong></td>
                        <td>${escapeHtml(email || "Anonymous")}</td>
                    </tr>
                    <tr>
                        <td style="padding: 4px 0;"><strong>Page:</strong></td>
                        <td><code>#/${escapeHtml(page || "unknown")}</code></td>
                    </tr>
                </table>
                <div style="padding: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(message)}</div>
                <p style="margin: 16px 0 0; font-size: 11px; color: #94a3b8;">Sent from Tickr Financial Intelligence</p>
            </div>
        `
    };

    await transporter.sendMail(mailOptions);
    return true;
};

export default {
    sendFeedbackEmail
};