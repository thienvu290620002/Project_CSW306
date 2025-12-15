using AutoMapper;
using ClinicAppointment.Data;
using ClinicAppointment.DTOs.PrescriptionDetails;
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
    [Authorize] // Add authorization to entire controller
    public class MedicalRecordsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public MedicalRecordsController(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpGet]
        [Authorize(Roles = "Doctor,Admin")] // Only doctors and admins can view all records
        public async Task<ActionResult<IEnumerable<MedicalRecordDto>>> GetMedicalRecords()
        {
            var records = await _context.MedicalRecords
                                        .Include(m => m.Appointment)
                                        .Include(m => m.Doctor).ThenInclude(d => d.User)
                                        .Include(m => m.Patient).ThenInclude(p => p.User)
                                        .Include(m => m.PrescriptionDetails)
                                        .ToListAsync();
            return _mapper.Map<List<MedicalRecordDto>>(records);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<MedicalRecordDto>> GetMedicalRecord(int id)
        {
            var record = await _context.MedicalRecords
                                       .Include(m => m.Appointment)
                                       .Include(m => m.Doctor).ThenInclude(d => d.User)
                                       .Include(m => m.Patient).ThenInclude(p => p.User)
                                       .Include(m => m.PrescriptionDetails)
                                       .FirstOrDefaultAsync(m => m.MedicalRecordId == id);
            if (record == null) return NotFound();
            return _mapper.Map<MedicalRecordDto>(record);
        }

        [HttpGet("my-records")]
        [Authorize] // Any authenticated user (patient) can view their own records
        public async Task<ActionResult<IEnumerable<MedicalRecordDto>>> GetMyMedicalRecords()
        {
            var userIdClaim = User.FindFirst(JwtRegisteredClaimNames.Sub) ?? User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
            {
                return Unauthorized("Invalid user id in token");
            }

            var patient = await _context.Patients.FirstOrDefaultAsync(p => p.UserId == userId);
            if (patient == null)
            {
                return NotFound("Patient profile not found");
            }

            var records = await _context.MedicalRecords
                .Include(m => m.Appointment)
                .Include(m => m.Doctor).ThenInclude(d => d.User)
                .Include(m => m.PrescriptionDetails).ThenInclude(pd => pd.Medicine)
                .Where(m => m.PatientId == patient.PatientId)
                .ToListAsync();

            return _mapper.Map<List<MedicalRecordDto>>(records);
        }

        [HttpPost]
        public async Task<ActionResult<MedicalRecordDto>> CreateMedicalRecord(MedicalRecordCreateDto dto)
        {
            var record = _mapper.Map<MedicalRecord>(dto);
            _context.MedicalRecords.Add(record);
            await _context.SaveChangesAsync();

            var recordDto = _mapper.Map<MedicalRecordDto>(record);
            return CreatedAtAction(nameof(GetMedicalRecord), new { id = record.MedicalRecordId }, recordDto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateMedicalRecord(int id, MedicalRecordUpdateDto dto)
        {
            var record = await _context.MedicalRecords.FindAsync(id);
            if (record == null) return NotFound();

            _mapper.Map(dto, record);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("{id}/status")]
        [Authorize(Roles = "Doctor,Admin")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
        {
            var record = await _context.MedicalRecords.FindAsync(id);
            if (record == null) return NotFound();

            record.Status = status;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteMedicalRecord(int id)
        {
            var record = await _context.MedicalRecords.FindAsync(id);
            if (record == null) return NotFound();

            _context.MedicalRecords.Remove(record);
            await _context.SaveChangesAsync();
            return NoContent();
        }
        [HttpGet("{id}/prescriptions")]
        public async Task<ActionResult<IEnumerable<PrescriptionDetailsDto>>> GetPrescriptions(int id)
        {
            var details = await _context.PrescriptionDetails
                .Include(pd => pd.Medicine)
                .Where(pd => pd.MedicalRecordId == id)
                .ToListAsync();

            var dtos = details.Select(pd => new PrescriptionDetailsDto
            {
                PrescriptionDetailId = pd.PrescriptionDetailId,
                MedicalRecordId = pd.MedicalRecordId,
                MedicineId = pd.MedicineId,
                MedicineName = pd.Medicine?.MedicineName,
                Quantity = pd.Quantity,
                Unit = "units" // Default unit as it's not in model
            }).ToList();

            return Ok(dtos);
        }

        [HttpPost("{id}/prescriptions")]
        [Authorize(Roles = "Doctor,Admin")]
        public async Task<ActionResult<PrescriptionDetailsDto>> AddPrescriptionItem(int id, AddPrescriptionItemDto dto)
        {
            var record = await _context.MedicalRecords.FindAsync(id);
            if (record == null) return NotFound("Medical record not found");

            var medicine = await _context.Medicines.FindAsync(dto.MedicineId);
            if (medicine == null) return NotFound("Medicine not found");

            if (medicine.Quantity < dto.Quantity)
            {
                return BadRequest($"Not enough stock. Available: {medicine.Quantity}");
            }

            // Deduct stock
            medicine.Quantity -= dto.Quantity;

            // Add prescription detail
            var detail = new PrescriptionDetails
            {
                MedicalRecordId = id,
                MedicineId = dto.MedicineId,
                Quantity = dto.Quantity,
                CreateAt = DateTime.UtcNow,
                UpdateAt = DateTime.UtcNow
            };

            _context.PrescriptionDetails.Add(detail);
            await _context.SaveChangesAsync();

            var resultDto = new PrescriptionDetailsDto
            {
                PrescriptionDetailId = detail.PrescriptionDetailId,
                MedicalRecordId = detail.MedicalRecordId,
                MedicineId = detail.MedicineId,
                MedicineName = medicine.MedicineName,
                Quantity = detail.Quantity,
                Unit = "units"
            };

            return Ok(resultDto);
        }

        [HttpDelete("prescriptions/{detailId}")]
        [Authorize(Roles = "Doctor,Admin")]
        public async Task<IActionResult> RemovePrescriptionItem(int detailId)
        {
            var detail = await _context.PrescriptionDetails.FindAsync(detailId);
            if (detail == null) return NotFound();

            // Restore stock
            var medicine = await _context.Medicines.FindAsync(detail.MedicineId);
            if (medicine != null)
            {
                medicine.Quantity += detail.Quantity;
            }

            _context.PrescriptionDetails.Remove(detail);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
