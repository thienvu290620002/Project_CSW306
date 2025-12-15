using ClinicAppointment.Data;
using ClinicAppointment.Models;
using ClinicAppointment.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ClinicAppointment.Repositories
{
    public class DoctorRepository : IDoctorRepository
    {
        private readonly AppDbContext _context;

        public DoctorRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Doctor>> GetAllAsync()
            => await _context.Doctors.Include(d => d.User).Include(d => d.Room).ToListAsync();

        public async Task<Doctor?> GetByIdAsync(int id)
            => await _context.Doctors.Include(d => d.User).Include(d => d.Room)
                                     .FirstOrDefaultAsync(d => d.DoctorId == id);

        public async Task<Doctor?> GetByUserIdAsync(int userId)
            => await _context.Doctors.Include(d => d.User).Include(d => d.Room)
                                     .FirstOrDefaultAsync(d => d.UserId == userId);

        public async Task AddAsync(Doctor doctor)
        {
            _context.Doctors.Add(doctor);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Doctor doctor)
        {
            _context.Doctors.Update(doctor);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Doctor doctor)
        {
            _context.Doctors.Remove(doctor);
            await _context.SaveChangesAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
