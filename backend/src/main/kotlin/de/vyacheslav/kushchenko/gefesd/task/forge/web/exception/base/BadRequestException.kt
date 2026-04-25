package de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base

import de.vyacheslav.kushchenko.gefesd.task.forge.web.response.WebErrorException

class BadRequestException(message: String = "Bad request") : WebErrorException(message, 400)
