using ClinicAppointment.Data;
using ClinicAppointment.Models;
using ClinicAppointment.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ClinicAppointment.Repositories
{
    public class PatientRepository : IPatientRepository
    {
        private readonly AppDbContext _context;

        public PatientRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Patient>> GetAllAsync()
        {
            return await _context.Patients
                .Include(p => p.User)
                .ThenInclude(u => u.Gender)
                .ToListAsync();
        }

        public async Task<Patient?> GetByIdAsync(int id)
            => await _context.Patients.Include(p => p.User)
                                      .ThenInclude(u => u.Gender)
                                      .FirstOrDefaultAsync(p => p.PatientId == id);



        public async Task<Patient?> GetByUserIdAsync(int userId)
        {
            return await _context.Patients
                .Include(p => p.User)
                .ThenInclude(u => u.Gender)
                .FirstOrDefaultAsync(p => p.UserId == userId);
        }

        public async Task AddAsync(Patient patient)
        {
            await _context.Patients.AddAsync(patient);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Patient patient)
        {
            var existingPatient = await _context.Patients
                .Include(p => p.User)
                .FirstOrDefaultAsync(p => p.PatientId == patient.PatientId);

            if (existingPatient == null)
                throw new Exception("Patient not found");

            // Update Patient fields
            existingPatient.Address = patient.Address ?? existingPatient.Address;
            existingPatient.Dob = patient.Dob ?? existingPatient.Dob;

            // Update User fields nếu có
            if (patient.User != null)
            {
                existingPatient.User.Fullname = patient.User.Fullname ?? existingPatient.User.Fullname;
                existingPatient.User.Email = patient.User.Email ?? existingPatient.User.Email;
                existingPatient.User.Phone = patient.User.Phone ?? existingPatient.User.Phone;

                if (patient.User.GenderId != null)
                    existingPatient.User.GenderId = patient.User.GenderId;
            }

            await _context.SaveChangesAsync();
        }



        public async Task DeleteAsync(Patient patient)
        {
            _context.Patients.Remove(patient);
            await _context.SaveChangesAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }

        public async Task<bool> UserExistsByEmailAsync(string email)
        {
            return await _context.Users.AnyAsync(u => u.Email == email);
        }

        public async Task<int> GetPatientRoleIdAsync()
        {
            var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "Patient");
            if (role == null) throw new InvalidOperationException("Role 'Patient' not found.");
            return role.RoleId;
        }

        public async Task AddUserAsync(User user)
        {
            await _context.Users.AddAsync(user);
            await _context.SaveChangesAsync();
        }
    }
}
