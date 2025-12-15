using AutoMapper;
using ClinicAppointment.DTOs.Doctors;
using ClinicAppointment.Models;
using ClinicAppointment.Repositories.Interfaces;

namespace ClinicAppointment.Services
{
    public class DoctorService
    {
        private readonly IDoctorRepository _repo;
        private readonly IMapper _mapper;

        public DoctorService(IDoctorRepository repo, IMapper mapper)
        {
            _repo = repo;
            _mapper = mapper;
        }

        public async Task<IEnumerable<DoctorDto>> GetAllAsync()
        {
            var doctors = await _repo.GetAllAsync();
            return _mapper.Map<IEnumerable<DoctorDto>>(doctors);
        }

        public async Task<DoctorDto?> GetByIdAsync(int id)
        {
            var doctor = await _repo.GetByIdAsync(id);
            return _mapper.Map<DoctorDto>(doctor);
        }

        public async Task<DoctorDto?> GetByUserIdAsync(int userId)
        {
            var doctor = await _repo.GetByUserIdAsync(userId);
            return _mapper.Map<DoctorDto>(doctor);
        }

        public async Task<DoctorDto> CreateAsync(DoctorCreateDto dto, int doctorRoleId)
        {
            var user = new User
            {
                Fullname = dto.FullName,
                Email = dto.Email,
                Phone = dto.Phone,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                RoleId = doctorRoleId,
                IsActive = true,
                IsDelete = false,
                CreateAt = DateTime.UtcNow,
                UpdateAt = DateTime.UtcNow
            };

            var doctor = new Doctor
            {
                User = user,
                Specialization = dto.Specialization,
                Experience = dto.Experience,
                RoomId = dto.RoomId,
                CreateAt = DateTime.UtcNow,
                UpdateAt = DateTime.UtcNow
            };

            await _repo.AddAsync(doctor);
            return _mapper.Map<DoctorDto>(doctor);
        }

        public async Task<bool> UpdateAsync(int id, DoctorUpdateDto dto)
        {
            var doctor = await _repo.GetByIdAsync(id);
            if (doctor == null) return false;

            // Cập nhật Doctor fields
            doctor.Specialization = dto.Specialization ?? doctor.Specialization;
            doctor.Experience = dto.Experience ?? doctor.Experience;
            if (dto.RoomId.HasValue) doctor.RoomId = dto.RoomId.Value;
            if (!string.IsNullOrEmpty(dto.Biography)) doctor.Biography = dto.Biography;

            // Cập nhật User fields
            if (!string.IsNullOrEmpty(dto.FullName)) doctor.User.Fullname = dto.FullName;
            if (!string.IsNullOrEmpty(dto.Email)) doctor.User.Email = dto.Email;
            if (!string.IsNullOrEmpty(dto.Phone)) doctor.User.Phone = dto.Phone;
            if (dto.GenderId.HasValue) doctor.User.GenderId = dto.GenderId.Value; // ← quan trọng

            await _repo.UpdateAsync(doctor);
            return true;
        }




        public async Task<bool> DeleteAsync(int id)
        {
            var doctor = await _repo.GetByIdAsync(id);
            if (doctor == null) return false;

            await _repo.DeleteAsync(doctor);
            return true;
        }

        public async Task<DoctorDto?> GetProfileAsync(int userId)
        {
            var doctor = await _repo.GetByUserIdAsync(userId);
            return _mapper.Map<DoctorDto>(doctor);
        }

    }
}
