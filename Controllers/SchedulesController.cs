using AutoMapper;
using ClinicAppointment.Data;
using ClinicAppointment.DTOs.Schedules;
using ClinicAppointment.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicAppointment.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SchedulesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public SchedulesController(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ScheduleDto>>> GetSchedules([FromQuery] int? doctorId, [FromQuery] DateTime? date)
        {
            var query = _context.Schedules
                                .Include(s => s.Doctor).ThenInclude(d => d.User)
                                .AsQueryable();

            if (doctorId.HasValue)
            {
                query = query.Where(s => s.DoctorId == doctorId.Value);
            }

            if (date.HasValue)
            {
                query = query.Where(s => s.Date.Date == date.Value.Date);
            }

            var schedules = await query.ToListAsync();
            return _mapper.Map<List<ScheduleDto>>(schedules);
        }
        [Authorize(Roles = "Doctor")]
        [HttpGet("my-schedules")]
        public async Task<ActionResult<IEnumerable<ScheduleDto>>> GetMySchedules([FromQuery] DateTime? date)
        {
            // Lấy UserId từ token
            var userIdClaim = User.Claims.FirstOrDefault(c => c.Type == "UserId");
            if (userIdClaim == null)
                return Unauthorized("Missing UserId in token");

            int userId = int.Parse(userIdClaim.Value);

            // Tìm doctor theo UserId
            var doctor = await _context.Doctors.FirstOrDefaultAsync(d => d.UserId == userId);
            if (doctor == null)
                return NotFound("You are not registered as a doctor");

            // Query schedules
            var query = _context.Schedules
                                .Include(s => s.Doctor).ThenInclude(d => d.User)
                                .Where(s => s.DoctorId == doctor.DoctorId)
                                .AsQueryable();

            if (date.HasValue)
            {
                query = query.Where(s => s.Date.Date == date.Value.Date);
            }

            var schedules = await query.ToListAsync();

            return _mapper.Map<List<ScheduleDto>>(schedules);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ScheduleDto>> GetSchedule(int id)
        {
            var schedule = await _context.Schedules
                                         .Include(s => s.Doctor).ThenInclude(d => d.User)
                                         .FirstOrDefaultAsync(s => s.ScheduleId == id);
            if (schedule == null) return NotFound();
            return _mapper.Map<ScheduleDto>(schedule);
        }

        [HttpPost]
        public async Task<ActionResult<ScheduleDto>> CreateSchedule(ScheduleCreateDto dto)
        {
            var schedule = _mapper.Map<Schedule>(dto);
            _context.Schedules.Add(schedule);
            await _context.SaveChangesAsync();
            
            // Reload to get navigation properties
            await _context.Entry(schedule).Reference(s => s.Doctor).LoadAsync();
            if (schedule.Doctor != null)
            {
                await _context.Entry(schedule.Doctor).Reference(d => d.User).LoadAsync();
            }

            return CreatedAtAction(nameof(GetSchedule), new { id = schedule.ScheduleId }, _mapper.Map<ScheduleDto>(schedule));
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSchedule(int id, ScheduleUpdateDto dto)
        {
            var schedule = await _context.Schedules.FindAsync(id);
            if (schedule == null) return NotFound();

            if (dto.Date.HasValue) schedule.Date = dto.Date.Value;
            if (dto.StartTime.HasValue) schedule.StartTime = dto.StartTime.Value;
            if (dto.EndTime.HasValue) schedule.EndTime = dto.EndTime.Value;
            schedule.MaxPatients = dto.MaxPatients;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSchedule(int id)
        {
            var schedule = await _context.Schedules.FindAsync(id);
            if (schedule == null) return NotFound();
            _context.Schedules.Remove(schedule);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
