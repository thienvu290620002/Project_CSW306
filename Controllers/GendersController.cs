using ClinicAppointment.Data;
using ClinicAppointment.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicAppointment.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GendersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public GendersController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/Genders
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Gender>>> GetGenders()
        {
            return await _context.Genders.ToListAsync();
        }

        // GET: api/Genders/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Gender>> GetGender(int id)
        {
            var gender = await _context.Genders.FindAsync(id);
            if (gender == null)
                return NotFound(new { message = "Gender not found" });

            return gender;
        }

        // POST: api/Genders
        [HttpPost]
        public async Task<ActionResult<Gender>> CreateGender(Gender gender)
        {
            if (string.IsNullOrWhiteSpace(gender.Name))
                return BadRequest(new { message = "genderName is required" });

            gender.CreateAt = DateTime.Now;
            gender.UpdateAt = DateTime.Now;

            _context.Genders.Add(gender);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetGender), new { id = gender.GenderId }, gender);
        }

        // PUT: api/Genders/5
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateGender(int id, Gender gender)
        {
            if (id != gender.GenderId)
                return BadRequest(new { message = "GenderId mismatch" });

            var existingGender = await _context.Genders.FindAsync(id);
            if (existingGender == null)
                return NotFound(new { message = "Gender not found" });

            // Update fields
            existingGender.Name = gender.Name;
            existingGender.UpdateAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Genders/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteGender(int id)
        {
            var gender = await _context.Genders
                .Include(g => g.Users) // kiểm tra ràng buộc FK
                .FirstOrDefaultAsync(g => g.GenderId == id);

            if (gender == null)
                return NotFound(new { message = "Gender not found" });

            if (gender.Users.Any())
                return BadRequest(new { message = "Cannot delete gender because it is referenced by Users." });

            _context.Genders.Remove(gender);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
