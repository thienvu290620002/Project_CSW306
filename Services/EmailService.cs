using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Configuration;

namespace ClinicAppointment.Services
{
    public interface IEmailService
    {
        Task SendActivationEmailAsync(string toEmail, string fullName, string activeCode);
    }

    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;

        public EmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task SendActivationEmailAsync(string toEmail, string fullName, string activeCode)
        {
            var section = _configuration.GetSection("EmailSettings");
            var host = section["Host"];
            var port = int.Parse(section["Port"] ?? "25");
            var from = section["From"];
            var user = section["User"];
            var pass = section["Password"];
            var enableSsl = bool.Parse(section["EnableSsl"] ?? "true");

            using var client = new SmtpClient(host!, port)
            {
                Credentials = new NetworkCredential(user, pass),
                EnableSsl = enableSsl
            };

            var message = new MailMessage(from!, toEmail)
            {
                Subject = "ClinicAppointment - Account Activation",
                Body = $"Hello {fullName},\n\nYour activation code is: {activeCode}\n\nUse this code in the activation form to activate your account.",
                IsBodyHtml = false
            };

            await client.SendMailAsync(message);
        }
    }
}
