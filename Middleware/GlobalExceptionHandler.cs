using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace ClinicAppointment.Middleware
{
    public class GlobalExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<GlobalExceptionMiddleware> _logger;

        public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, ex.Message);
                await HandleExceptionAsync(context, ex);
            }
        }

        private static Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            var code = StatusCodes.Status500InternalServerError;
            var message = "An error occurred while processing your request.";

            if (exception is DbUpdateException) code = StatusCodes.Status409Conflict;
            else if (exception is UnauthorizedAccessException) code = StatusCodes.Status401Unauthorized;
            else if (exception is ArgumentException) code = StatusCodes.Status400BadRequest;
            else if (exception is KeyNotFoundException) code = StatusCodes.Status404NotFound;

            context.Response.ContentType = "application/json";
            context.Response.StatusCode = code;

            var result = System.Text.Json.JsonSerializer.Serialize(new
            {
                error = message,
                detail = exception.Message,
                timestamp = DateTime.UtcNow
            });

            return context.Response.WriteAsync(result);
        }
    }

}
