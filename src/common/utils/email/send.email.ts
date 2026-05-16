import nodemailer from "nodemailer";

import {
  Application_Name,
  EMAIL_APP,
  EMAIL_APP_PASSWORD,
} from "../../../config";
import { BadRequestException } from "../../exceptions";
import Mail from "nodemailer/lib/mailer";

export const sendEmail = async ({
  to,
  cc,
  bcc,
  subject,
  html,
  attachments,
}: Mail.Options): Promise<void> => {
  if (!to && !cc && !bcc) {
    throw new BadRequestException("Invalid recipient");
  }

  if (!(html as string).length && !attachments?.length) {
    throw new BadRequestException("Invalid mail content");
  }
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: `${EMAIL_APP}`,
      pass: `${EMAIL_APP_PASSWORD}`,
    },
  });

  // Send an email using async/await
  const info = await transporter.sendMail({
    from: `"${Application_Name}" <${EMAIL_APP}>`,
    to,
    cc,
    bcc,
    subject,
    html, // HTML version of the message
    attachments,
  });

  console.log("Message sent:", info.messageId);
};
