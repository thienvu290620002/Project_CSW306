using AutoMapper;
using ClinicAppointment.DTOs.Room;
using ClinicAppointment.Models;
using ClinicAppointment.Repositories.Interfaces;

namespace ClinicAppointment.Services
{
    public class RoomService
    {
        private readonly IRoomRepository _roomRepo;
        private readonly IMapper _mapper;

        public RoomService(IRoomRepository roomRepo, IMapper mapper)
        {
            _roomRepo = roomRepo;
            _mapper = mapper;
        }

        public async Task<IEnumerable<RoomDto>> GetAllAsync()
        {
            var rooms = await _roomRepo.GetAllAsync();
            return _mapper.Map<IEnumerable<RoomDto>>(rooms);
        }

        public async Task<RoomDto?> GetByIdAsync(int id)
        {
            var room = await _roomRepo.GetByIdAsync(id);
            return _mapper.Map<RoomDto>(room);
        }

        public async Task<RoomDto> CreateAsync(RoomCreateDto dto)
        {
            var room = _mapper.Map<Room>(dto);
            room.CreateAt = DateTime.UtcNow;
            room.UpdateAt = DateTime.UtcNow;

            await _roomRepo.AddAsync(room);
            return _mapper.Map<RoomDto>(room);
        }

        public async Task<bool> UpdateAsync(int id, RoomUpdateDto dto)
        {
            var room = await _roomRepo.GetByIdAsync(id);
            if (room == null) return false;

            _mapper.Map(dto, room);
            room.UpdateAt = DateTime.UtcNow;

            await _roomRepo.UpdateAsync(room);
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var room = await _roomRepo.GetByIdAsync(id);
            if (room == null) return false;

            await _roomRepo.DeleteAsync(room);
            return true;
        }
    }
}
