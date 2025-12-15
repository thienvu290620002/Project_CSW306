using AutoMapper;
using ClinicAppointment.Models;
using ClinicAppointment.DTOs.Room;

namespace ClinicAppointment.Mappings
{
    public class RoomMappingProfile : Profile
    {
        public RoomMappingProfile()
        {
            CreateMap<Room, RoomDto>();

            CreateMap<RoomCreateDto, Room>()
                .ForMember(dest => dest.CreateAt, opt => opt.MapFrom(src => DateTime.UtcNow))
                .ForMember(dest => dest.UpdateAt, opt => opt.MapFrom(src => DateTime.UtcNow));

            CreateMap<RoomUpdateDto, Room>()
                .ForAllMembers(opt => opt.Condition(
                    (src, dest, value) => value != null
                ));
        }
    }
}
