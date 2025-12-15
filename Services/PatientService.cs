using AutoMapper;
using ClinicAppointment.DTOs.Patients;
using ClinicAppointment.Models;
using ClinicAppointment.Repositories.Interfaces;

namespace ClinicAppointment.Services
{
    public class PatientService
    {
        private readonly IPatientRepository _repo;
        private readonly IMapper _mapper;

        public PatientService(IPatientRepository repo, IMapper mapper)
        {
            _repo = repo;
            _mapper = mapper;
        }

        public async Task<IEnumerable<PatientDto>> GetAllAsync()
        {
            var patients = await _repo.GetAllAsync();
            return _mapper.Map<IEnumerable<PatientDto>>(patients);
        }

        public async Task<PatientDto?> GetByIdAsync(int id)
        {
            var patient = await _repo.GetByIdAsync(id);
            return _mapper.Map<PatientDto>(patient);
        }

        public async Task<PatientDto?> GetByUserIdAsync(int userId)
        {
            var patient = await _repo.GetByUserIdAsync(userId);
            return _mapper.Map<PatientDto>(patient);
        }

        public async Task<PatientDto> CreateAsync(PatientCreateDto dto)
        {
            if (await _repo.UserExistsByEmailAsync(dto.Email))
                throw new InvalidOperationException("Email already exists");

            var user = new User
            {
                Fullname = dto.FullName,
                Email = dto.Email,
                Phone = dto.Phone,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                IsActive = true,
                IsDelete = false,
                CreateAt = DateTime.UtcNow,
                UpdateAt = DateTime.UtcNow,
                RoleId = await _repo.GetPatientRoleIdAsync() 
            };

            await _repo.AddUserAsync(user);

            var patient = new Patient
            {
                UserId = user.UserId, 
                Dob = dto.Dob,
                Address = dto.Address,
                CreateAt = DateTime.UtcNow,
                UpdateAt = DateTime.UtcNow
            };

            await _repo.AddAsync(patient);
            return _mapper.Map<PatientDto>(patient);
        }


        public async Task<bool> UpdateAsync(int id, PatientUpdateDto dto)
        {
            var patient = await _repo.GetByIdAsync(id);
            if (patient == null) return false;

            // Cập nhật các field Patient
            patient.Dob = dto.Dob ?? patient.Dob;
            patient.Address = dto.Address ?? patient.Address;

            // Cập nhật các field User
            if (dto.FullName != null) patient.User.Fullname = dto.FullName;
            if (dto.Email != null) patient.User.Email = dto.Email;
            if (dto.Phone != null) patient.User.Phone = dto.Phone;

            // Cập nhật GenderId nếu có
            if (dto.GenderId.HasValue)
            {
                // đảm bảo User object không null
                if (patient.User == null) patient.User = new User();
                patient.User.GenderId = dto.GenderId.Value;
            }

            patient.UpdateAt = DateTime.UtcNow;

            await _repo.UpdateAsync(patient);
            return true;
        }


        public async Task<bool> DeleteAsync(int id)
        {
            var patient = await _repo.GetByIdAsync(id);
            if (patient == null) return false;

            await _repo.DeleteAsync(patient);
            return true;
        }
    }
}
