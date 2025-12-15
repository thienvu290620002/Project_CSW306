//using ClinicAppointment.Data;
//using ClinicAppointment.Models;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.EntityFrameworkCore;

//namespace ClinicAppointment.Controllers
//{
//    [Route("api/[controller]")]
//    [ApiController]
//    public class RoomsController : ControllerBase
//    {
//        private readonly AppDbContext _context;

//        public RoomsController(AppDbContext context)
//        {
//            _context = context;
//        }

//        [HttpGet]
//        public async Task<ActionResult<IEnumerable<Room>>> GetRooms()
//        {
//            return await _context.Rooms.ToListAsync();
//        }

//        [HttpGet("{id}")]
//        public async Task<ActionResult<Room>> GetRoom(int id)
//        {
//            var room = await _context.Rooms.FindAsync(id);
//            if (room == null) return NotFound();
//            return room;
//        }

//        [HttpPost]
//        public async Task<ActionResult<Room>> CreateRoom(Room room)
//        {
//            _context.Rooms.Add(room);
//            await _context.SaveChangesAsync();
//            return CreatedAtAction(nameof(GetRoom), new { id = room.RoomId }, room);
//        }

//        [HttpPut("{id}")]
//        public async Task<IActionResult> UpdateRoom(int id, Room room)
//        {
//            if (id != room.RoomId) return BadRequest();

//            _context.Entry(room).State = EntityState.Modified;
//            try
//            {
//                await _context.SaveChangesAsync();
//            }
//            catch (DbUpdateConcurrencyException)
//            {
//                if (!await _context.Rooms.AnyAsync(r => r.RoomId == id)) return NotFound();
//                throw;
//            }
//            return NoContent();
//        }

//        [HttpDelete("{id}")]
//        public async Task<IActionResult> DeleteRoom(int id)
//        {
//            var room = await _context.Rooms.FindAsync(id);
//            if (room == null) return NotFound();

//            _context.Rooms.Remove(room);
//            await _context.SaveChangesAsync();
//            return NoContent();
//        }
//    }
//}

using ClinicAppointment.Data;
using ClinicAppointment.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicAppointment.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")] 
    public class RoomsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public RoomsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Room>>> GetRooms()
            => Ok(await _context.Rooms.ToListAsync());

        [HttpGet("{id}")]
        public async Task<ActionResult<Room>> GetRoom(int id)
        {
            var room = await _context.Rooms.FindAsync(id);
            if (room == null) return NotFound();
            return Ok(room);
        }

        [HttpPost]
        public async Task<ActionResult<Room>> CreateRoom(Room room)
        {
            room.CreateAt = DateTime.UtcNow;
            room.UpdateAt = DateTime.UtcNow;

            _context.Rooms.Add(room);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetRoom), new { id = room.RoomId }, room);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateRoom(int id, Room room)
        {
            var existingRoom = await _context.Rooms.FindAsync(id);
            if (existingRoom == null) return NotFound();

            existingRoom.RoomNumber = room.RoomNumber;
            existingRoom.IsActive = room.IsActive;
            existingRoom.UpdateAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteRoom(int id)
        {
            var room = await _context.Rooms.FindAsync(id);
            if (room == null) return NotFound();

            _context.Rooms.Remove(room);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}

