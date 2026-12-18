import nodemailer from 'nodemailer'
import type { Transporter } from 'nodemailer'
import type { Mailer } from './service'

export interface MailerConfig {
  smtpHost: string
  smtpPort: number
  smtpUser: string
  smtpPass: string
  siteUrl: string
  isDev: boolean
}

const SUBJECTS = {
  create: 'Create your Paper Museum password',
  reset: 'Reset your Paper Museum password',
} as const

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

function buildBodies(kind: 'create' | 'reset', link: string, siteUrl: string) {
  const line = kind === 'create' ? 'Click the button to create your password.' : 'Click the button to reset your password.'
  const button = kind === 'create' ? 'Create password' : 'Reset password'
  const safeLink = escapeHtml(link)
  const logo = escapeHtml(`${siteUrl}/logo-512.png`)
  const text = `${line}\n\n${link}\n\nThis link works for 1 hour.\n\nDidn't ask for this? You can ignore this email.\n`
  const html = `<!DOCTYPE html>
<html><body style="margin:0;padding:24px;background:#f6f3ec;font-family:Arial,Helvetica,sans-serif;color:#222;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:8px;padding:32px;">
<tr><td align="center"><img src="${logo}" alt="Paper Museum" width="72" height="72" style="display:block;border:0;"></td></tr>
<tr><td align="center" style="padding:24px 0 8px;font-size:16px;line-height:24px;">${line}</td></tr>
<tr><td align="center" style="padding:16px 0;"><a href="${safeLink}" style="display:inline-block;background:#1f4d3a;color:#ffffff;text-decoration:none;font-size:16px;padding:12px 28px;border-radius:6px;">${button}</a></td></tr>
<tr><td align="center" style="font-size:13px;line-height:20px;color:#555;">This link works for 1 hour.</td></tr>
<tr><td align="center" style="padding-top:8px;font-size:13px;line-height:20px;color:#555;">Didn't ask for this? You can ignore this email.</td></tr>
</table></td></tr></table>
</body></html>`
  return { text, html }
}

export function createMailer(config: MailerConfig): Mailer {
  let transport: Transporter | undefined
  const getTransport = () =>
    (transport ??= nodemailer.createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpPort === 465,
      auth: { user: config.smtpUser, pass: config.smtpPass },
    }))

  return {
    async send(to, kind, link) {
      if (!config.smtpHost) {
        if (config.isDev) {
          console.info('[account] link for', to, link)
          return
        }
        throw new Error('Email is not configured')
      }
      const { text, html } = buildBodies(kind, link, config.siteUrl)
      await getTransport().sendMail({
        from: `Paper Museum <${config.smtpUser}>`,
        to,
        subject: SUBJECTS[kind],
        text,
        html,
      })
    },
  }
}
