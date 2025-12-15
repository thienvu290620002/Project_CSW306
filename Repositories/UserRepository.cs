using ClinicAppointment.Data;
using ClinicAppointment.Models;
using ClinicAppointment.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ClinicAppointment.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly AppDbContext _context;

        public UserRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<User>> GetAllAsync()
            => await _context.Users.ToListAsync();

        public async Task<User?> GetByIdAsync(int id)
            => await _context.Users.FirstOrDefaultAsync(x => x.UserId == id);

        public async Task<User?> GetByEmailAsync(string email)
            => await _context.Users.FirstOrDefaultAsync(x => x.Email == email);

        public async Task AddAsync(User user)
        {
            await _context.Users.AddAsync(user);
        }

        public Task UpdateAsync(User user)
        {
            _context.Users.Update(user);
            return Task.CompletedTask;
        }

        public Task DeleteAsync(User user)
        {
            _context.Users.Remove(user);
            return Task.CompletedTask;
        }

        public async Task<bool> ExistsAsync(int id)
            => await _context.Users.AnyAsync(x => x.UserId == id);

        public async Task SaveChangesAsync()
            => await _context.SaveChangesAsync();
    }
}
