using AutoMapper;
using ClinicAppointment.Data;
using ClinicAppointment.DTOs.PrescriptionDetails;
using ClinicAppointment.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicAppointment.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PrescriptionDetailsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public PrescriptionDetailsController(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<PrescriptionDetailsDto>>> GetPrescriptionDetails()
        {
            var details = await _context.PrescriptionDetails
                                        .Include(p => p.MedicalRecord)
                                        .ToListAsync();
            return _mapper.Map<List<PrescriptionDetailsDto>>(details);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<PrescriptionDetailsDto>> GetPrescriptionDetail(int id)
        {
            var detail = await _context.PrescriptionDetails
                                       .Include(p => p.MedicalRecord)
                                       .FirstOrDefaultAsync(p => p.PrescriptionDetailId == id);
            if (detail == null) return NotFound();
            return _mapper.Map<PrescriptionDetailsDto>(detail);
        }

        [HttpPost]
        public async Task<ActionResult<PrescriptionDetailsDto>> CreatePrescriptionDetail(PrescriptionDetailsCreateDto dto)
        {
            var detail = _mapper.Map<PrescriptionDetails>(dto);
            _context.PrescriptionDetails.Add(detail);
            await _context.SaveChangesAsync();

            var detailDto = _mapper.Map<PrescriptionDetailsDto>(detail);
            return CreatedAtAction(nameof(GetPrescriptionDetail), new { id = detail.PrescriptionDetailId }, detailDto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePrescriptionDetail(int id, PrescriptionDetailsUpdateDto dto)
        {
            var detail = await _context.PrescriptionDetails.FindAsync(id);
            if (detail == null) return NotFound();

            _mapper.Map(dto, detail);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePrescriptionDetail(int id)
        {
            var detail = await _context.PrescriptionDetails.FindAsync(id);
            if (detail == null) return NotFound();

            _context.PrescriptionDetails.Remove(detail);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
