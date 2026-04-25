package de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base

import de.vyacheslav.kushchenko.gefesd.task.forge.web.response.WebErrorException

class ForbiddenException(message: String = "Forbidden") : WebErrorException(message, 403)
