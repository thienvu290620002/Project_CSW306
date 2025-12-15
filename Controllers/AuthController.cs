using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ClinicAppointment.Data;
using ClinicAppointment.DTOs.Auth;
using ClinicAppointment.Models;
using ClinicAppointment.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace ClinicAppointment.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _emailService;

        public AuthController(AppDbContext context, IConfiguration configuration, IEmailService emailService)
        {
            _context = context;
            _configuration = configuration;
            _emailService = emailService;
        }

        [HttpPost("login")]
        public async Task<ActionResult<LoginResponseDto>> Login(LoginRequestDto request)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Email == request.Email);
            if (user == null) return Unauthorized("Invalid credentials");

            if (!user.IsActive)
                return Unauthorized("Account is not activated");

            if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
                return Unauthorized("Invalid credentials");

            var jwtSection = _configuration.GetSection("Jwt");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSection["Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
    {
        new Claim(JwtRegisteredClaimNames.Sub, user.UserId.ToString()),
            new Claim("UserId", user.UserId.ToString()),
        new Claim(JwtRegisteredClaimNames.Email, user.Email),
        new Claim(ClaimTypes.Name, user.Fullname),
        new Claim(ClaimTypes.Role, user.Role.Name)
    };

            var token = new JwtSecurityToken(
                issuer: jwtSection["Issuer"],
                audience: jwtSection["Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(double.Parse(jwtSection["ExpireMinutes"]!)),
                signingCredentials: creds
            );

            var tokenString = new JwtSecurityTokenHandler().WriteToken(token);

            // Lấy doctorId hoặc patientId nếu có
            int? doctorId = null;
            int? patientId = null;

            if (user.Role.Name.Equals("Doctor", StringComparison.OrdinalIgnoreCase))
            {
                var doctor = await _context.Doctors.FirstOrDefaultAsync(d => d.UserId == user.UserId);
                if (doctor != null) doctorId = doctor.DoctorId;
            }
            else if (user.Role.Name.Equals("Patient", StringComparison.OrdinalIgnoreCase))
            {
                var patient = await _context.Patients.FirstOrDefaultAsync(p => p.UserId == user.UserId);
                if (patient != null) patientId = patient.PatientId;
            }

            return new LoginResponseDto
            {
                Token = tokenString,
                FullName = user.Fullname,
                Role = user.Role.Name,
                DoctorId = doctorId,
                PatientId = patientId
            };
        }


        [HttpPost("register")]
        public async Task<ActionResult<RegisterResponseDto>> Register(RegisterRequestDto request)
        {
            var exists = await _context.Users.AnyAsync(u => u.Email == request.Email);
            if (exists)
            {
                return BadRequest("Email already exists");
            }

            var random = new Random();
            var activeCode = random.Next(100000, 1000000).ToString(); // 6-digit code

            var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == request.Role);
            if (role == null)
            {
                return BadRequest($"Role '{request.Role}' not found");
            }

            var user = new User
            {
                Fullname = request.FullName,
                Email = request.Email,
                Phone = request.Phone,
                RoleId = role.RoleId,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                CreateAt = DateTime.UtcNow,
                UpdateAt = DateTime.UtcNow,
                ActiveCode = activeCode,
                IsActive = false,
                IsDelete = false
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            // Create linked Doctor or Patient profile
            if (string.Equals(role.Name, "Doctor", StringComparison.OrdinalIgnoreCase))
            {
                var doctor = new Doctor
                {
                    UserId = user.UserId,
                    CreateAt = DateTime.UtcNow,
                    UpdateAt = DateTime.UtcNow
                };
                _context.Doctors.Add(doctor);
                await _context.SaveChangesAsync();
            }
            else if (string.Equals(role.Name, "Patient", StringComparison.OrdinalIgnoreCase))
            {
                var patient = new Patient
                {
                    UserId = user.UserId,
                    CreateAt = DateTime.UtcNow,
                    UpdateAt = DateTime.UtcNow
                };
                _context.Patients.Add(patient);
                await _context.SaveChangesAsync();
            }

            await _emailService.SendActivationEmailAsync(user.Email, user.Fullname, activeCode);

            return new RegisterResponseDto
            {
                UserId = user.UserId,
                Email = user.Email,
                ActiveCode = activeCode
            };
        }

        [HttpPost("activate")]
        public async Task<IActionResult> Activate(ActivateRequestDto request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
            if (user == null)
            {
                return BadRequest("User not found");
            }

            if (user.IsActive)
            {
                return Ok("Account already active");
            }

            if (string.IsNullOrEmpty(user.ActiveCode) || !string.Equals(user.ActiveCode, request.Code, StringComparison.Ordinal))
            {
                return BadRequest("Invalid activation code");
            }

            user.IsActive = true;
            user.ActiveCode = null;
            await _context.SaveChangesAsync();

            return Ok("Account activated successfully");
        }
    }
}
