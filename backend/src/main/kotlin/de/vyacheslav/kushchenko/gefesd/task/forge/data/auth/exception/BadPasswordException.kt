package de.vyacheslav.kushchenko.gefesd.task.forge.data.auth.exception

import de.vyacheslav.kushchenko.gefesd.task.forge.web.response.WebErrorException

class BadPasswordException(message: String = "Bad password") : WebErrorException(message, 400)