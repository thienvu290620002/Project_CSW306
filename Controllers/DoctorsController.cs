using ClinicAppointment.DTOs.Doctors;
using ClinicAppointment.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ClinicAppointment.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DoctorsController : ControllerBase
    {
        private readonly DoctorService _service;

        public DoctorsController(DoctorService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<DoctorDto>>> GetDoctors()
            => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<ActionResult<DoctorDto>> GetDoctor(int id)
        {
            var doctor = await _service.GetByIdAsync(id);
            if (doctor == null) return NotFound();
            return Ok(doctor);
        }

        [HttpPost]
        public async Task<ActionResult<DoctorDto>> CreateDoctor(DoctorCreateDto dto)
        {
            // Lấy role DoctorId từ DB hoặc config
            int doctorRoleId = 2; // ví dụ
            var doctor = await _service.CreateAsync(dto, doctorRoleId);
            return CreatedAtAction(nameof(GetDoctor), new { id = doctor.DoctorId }, doctor);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<DoctorDto>> UpdateDoctor(int id, [FromBody] DoctorUpdateDto dto)
        {
            var success = await _service.UpdateAsync(id, dto);
            if (!success) return NotFound("Doctor not found");

            var updatedDoctor = await _service.GetByIdAsync(id);
            return Ok(updatedDoctor);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDoctor(int id)
        {
            var success = await _service.DeleteAsync(id);
            if (!success) return NotFound();
            return NoContent();
        }

        [HttpGet("profile")]
        [Authorize(Roles = "Doctor,Admin")]
        public async Task<ActionResult<DoctorDto>> GetMyProfile()
        {
            var userId = int.Parse(User.FindFirst("UserId")!.Value);
            var doctor = await _service.GetByUserIdAsync(userId);
            if (doctor == null) return NotFound("Doctor profile not found");
            return Ok(doctor);
        }
      

    }
}
