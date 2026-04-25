package de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base

import de.vyacheslav.kushchenko.gefesd.task.forge.web.response.WebErrorException

class NotFoundException(message: String = "Not found") : WebErrorException(message, 404)