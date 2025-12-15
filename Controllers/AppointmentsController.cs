using AutoMapper;
using ClinicAppointment.Data;
//using ClinicAppointment.DTOs;
using ClinicAppointment.DTOs.Appointments;
using ClinicAppointment.DTOs.MedicalRecords;
using ClinicAppointment.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace ClinicAppointment.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AppointmentsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public AppointmentsController(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AppointmentDto>>> GetAppointments()
        {
            var appointments = await _context.Appointments
                                             .Include(a => a.Patient).ThenInclude(p => p.User)
                                             .Include(a => a.Doctor).ThenInclude(d => d.User)
                                             .Include(a => a.Schedule)
                                             .ToListAsync();
            return _mapper.Map<List<AppointmentDto>>(appointments);
        }

        [HttpGet("my-doctor-appointments")]
        [Authorize(Roles = "Doctor,Admin")]
        public async Task<ActionResult<IEnumerable<AppointmentDto>>> GetAppointmentsForCurrentDoctor()
        {
            var userIdClaim = User.FindFirst(JwtRegisteredClaimNames.Sub) ?? User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
            {
                return Unauthorized("Invalid user id in token");
            }

            // Tìm doctor theo khóa ngoại UserId để tránh phụ thuộc vào navigation
            var doctor = await _context.Doctors.FirstOrDefaultAsync(d => d.UserId == userId);
            if (doctor == null)
            {
                return BadRequest("Doctor profile not found for this user");
            }

            var appointments = await _context.Appointments
                                             .Include(a => a.Patient).ThenInclude(p => p.User)
                                             .Include(a => a.Doctor).ThenInclude(d => d.User)
                                             .Include(a => a.Schedule)
                                             .Where(a => a.DoctorId == doctor.DoctorId)
                                             .ToListAsync();

            return _mapper.Map<List<AppointmentDto>>(appointments);
        }

        [HttpGet("my-appointments")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<AppointmentDto>>> GetAppointmentsForCurrentPatient()
        {
            var userIdClaim = User.FindFirst(JwtRegisteredClaimNames.Sub) ?? User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
            {
                return Unauthorized("Invalid user id in token");
            }

            var patient = await _context.Patients.FirstOrDefaultAsync(p => p.UserId == userId);
            if (patient == null)
            {
                return BadRequest("Patient profile not found for this user");
            }

            var appointments = await _context.Appointments
                                             .Include(a => a.Patient).ThenInclude(p => p.User)
                                             .Include(a => a.Doctor).ThenInclude(d => d.User)
                                             .Include(a => a.Schedule)
                                             .Where(a => a.PatientId == patient.PatientId)
                                             .ToListAsync();

            return _mapper.Map<List<AppointmentDto>>(appointments);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<AppointmentDto>> GetAppointment(int id)
        {
            var appointment = await _context.Appointments
                                            .Include(a => a.Patient).ThenInclude(p => p.User)
                                            .Include(a => a.Doctor).ThenInclude(d => d.User)
                                            .Include(a => a.Schedule)
                                            .FirstOrDefaultAsync(a => a.AppointmentId == id);
            if (appointment == null) return NotFound();
            return _mapper.Map<AppointmentDto>(appointment);
        }

        [HttpPost]
        public async Task<ActionResult<AppointmentDto>> CreateAppointment(AppointmentCreateDto dto)
        {
            var appointment = _mapper.Map<Appointment>(dto);
            _context.Appointments.Add(appointment);
            await _context.SaveChangesAsync();

            var appointmentDto = _mapper.Map<AppointmentDto>(appointment);
            return CreatedAtAction(nameof(GetAppointment), new { id = appointment.AppointmentId }, appointmentDto);
        }

        [HttpPost("book")]
        [Authorize]
        public async Task<ActionResult<AppointmentDto>> BookAppointment(AppointmentBookDto dto)
        {
            var userIdClaim = User.FindFirst(JwtRegisteredClaimNames.Sub) ?? User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
            {
                return Unauthorized("Invalid user id in token");
            }

            var patient = await _context.Patients
                                        .Include(p => p.User)
                                        .FirstOrDefaultAsync(p => p.UserId == userId);
            if (patient == null)
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return BadRequest("User not found for this token");
                }

                patient = new Patient
                {
                    UserId = userId,
                    CreateAt = DateTime.UtcNow,
                    UpdateAt = DateTime.UtcNow
                };

                _context.Patients.Add(patient);
                await _context.SaveChangesAsync();
            }

            var doctor = await _context.Doctors.FindAsync(dto.DoctorId);
            if (doctor == null)
            {
                return BadRequest("Doctor not found");
            }

            // Business Validation 1: Cannot book appointment in the past
            // Temporarily disabled for testing
            /*
            if (dto.AppointmentTime < DateTime.UtcNow)
            {
                return BadRequest("Cannot book appointment in the past");
            }
            */

            // Business Validation 2: Validate schedule if provided
            if (dto.ScheduleId.HasValue)
            {
                var schedule = await _context.Schedules.FindAsync(dto.ScheduleId.Value);
                if (schedule == null)
                {
                    return BadRequest("Schedule not found");
                }

                // Check if appointment date matches schedule date
                if (schedule.Date.Date != dto.AppointmentTime.Date)
                {
                    return BadRequest("Appointment date does not match schedule date");
                }

                // Check if appointment time is within schedule hours
                // Temporarily disabled for testing
                /*
                var appointmentTimeOnly = TimeOnly.FromDateTime(dto.AppointmentTime);
                if (appointmentTimeOnly < TimeOnly.FromTimeSpan(schedule.StartTime) ||
                    appointmentTimeOnly >= TimeOnly.FromTimeSpan(schedule.EndTime))
                {
                    return BadRequest("Appointment time is outside schedule hours");
                }
                */
            }

            // Business Validation 3: Check for double booking
            var hasConflict = await _context.Appointments
    .AnyAsync(a => a.DoctorId == dto.DoctorId &&
                  a.AppointmentTime == dto.AppointmentTime &&
                  (a.Status == "Pending" || a.Status == "Confirm"));


            if (hasConflict)
            {
                return BadRequest("Doctor already has an appointment at this time");
            }

            var appointment = new Appointment
            {
                PatientId = patient.PatientId,
                DoctorId = dto.DoctorId,
                ScheduleId = dto.ScheduleId,
                AppointmentTime = dto.AppointmentTime,
                Status = "Pending",
                Reason = dto.Reason,
                CreateAt = DateTime.UtcNow,
                UpdateAt = DateTime.UtcNow
            };

            _context.Appointments.Add(appointment);
            await _context.SaveChangesAsync();

            var appointmentDto = _mapper.Map<AppointmentDto>(appointment);
            return CreatedAtAction(nameof(GetAppointment), new { id = appointment.AppointmentId }, appointmentDto);
        }

        [HttpPut("{id}/status")]
        [Authorize(Roles = "Doctor,Admin")]
        public async Task<IActionResult> UpdateAppointmentStatus(int id, [FromBody] AppointmentStatusUpdateDto dto)
        {
            var validStatuses = new[] { "Pending", "Confirm", "Complete", "Cancel" };
            if (string.IsNullOrWhiteSpace(dto.Status) || !validStatuses.Contains(dto.Status))
                return BadRequest("Invalid status value.");

            var appointment = await _context.Appointments
                                            .Include(a => a.Patient)
                                            .Include(a => a.Doctor)
                                            .FirstOrDefaultAsync(a => a.AppointmentId == id);
            if (appointment == null) return NotFound();

            appointment.Status = dto.Status;
            appointment.UpdateAt = DateTime.UtcNow;

            if (dto.Status == "Complete")
            {
                // Kiểm tra đã có MedicalRecord chưa
                var existingRecord = await _context.MedicalRecords
                                                   .FirstOrDefaultAsync(m => m.AppointmentId == appointment.AppointmentId);

                if (existingRecord == null)
                {
                    var medicalRecord = new MedicalRecord
                    {
                        AppointmentId = appointment.AppointmentId,
                        PatientId = appointment.PatientId ?? throw new Exception("PatientId is null"),
                        DoctorId = appointment.DoctorId ?? throw new Exception("DoctorId is null"),
                        Diagnosis = "",
                        Prescription = "",
                        Note = "",
                        Status = "Pending",
                        CreateAt = DateTime.UtcNow,
                        UpdateAt = DateTime.UtcNow
                    };

                    _context.MedicalRecords.Add(medicalRecord);

                    Console.WriteLine($"[INFO] Created MedicalRecord for AppointmentId={appointment.AppointmentId}");
                }
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }



        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAppointment(int id)
        {
            var appointment = await _context.Appointments.FindAsync(id);
            if (appointment == null) return NotFound();

            _context.Appointments.Remove(appointment);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
