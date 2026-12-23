import mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendEmail = async (options) => {
    const mailGenerator = new mailgen({
        theme: "salted",
        product: {
            name: "Project Manager",
            link: "https://projectmanager.com"
        }
    })
    const emailText = mailGenerator.generatePlaintext(options.mailgenContent)
    const emailhtml = mailGenerator.generate(options.mailgenContent)

    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: process.env.MAILTRAP_SMTP_PORT,
        auth: {
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASS
        }
    })

    const mail = {
        from: "mail.projectmanager@example.com",
        to: options.email,
        subject: options.subject,
        text: emailText,
        html: emailhtml
    }
    try {
        await transporter.sendMail(mail)
    }
    catch (error) {
        console.error(error)
    }
}

const mailVerification = (username, url) => {
    return {
        body: {
            name: username,
            intro: "Welcome to our App! We're excited to have you on board",
            action: {
                instruction: "Please click the below button to verify your mail",
                button: {
                    color: "#8d4541",
                    text: "Click to Verify",
                    link: url
                }
            },
            outro: "Need help or Questions? just reply to this mail, we'd love to help"
        }
    }
}
const forgortPassword = (username, url) => {
    return {
        body: {
            name: username,
            intro: "You have requested to reset the password of your account",
            action: {
                instruction: "To reset the password click on the following button",
                button: {
                    color: "#8d4541",
                    text: "Change Password",
                    link: url
                }
            },
            outro: "Need help or Questions? just reply to this mail, we'd love to help"
        }
    }
}

const projectInviteMail = (username, projectName, role, url) => {
    return {
        body: {
            name: username,
            intro: `You have been added to the project "${projectName}" as "${role}".`,
            action: {
                instruction: "Click the button below to view the project:",
                button: {
                    color: "#8d4541",
                    text: "Open Project",
                    link: url
                }
            },
            outro: "Need help or have questions? Just reply to this mail, we'd love to help."
        }
    }
}

const forgotPassword = forgortPassword;

export { mailVerification, forgotPassword, forgortPassword, sendEmail, projectInviteMail }