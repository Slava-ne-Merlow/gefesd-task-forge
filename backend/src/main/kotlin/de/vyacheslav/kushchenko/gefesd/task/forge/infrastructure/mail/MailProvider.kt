package de.vyacheslav.kushchenko.gefesd.task.forge.infrastructure.mail

interface MailProvider {
    fun sendText(to: String, subject: String, body: String, bcc: String? = null)
}