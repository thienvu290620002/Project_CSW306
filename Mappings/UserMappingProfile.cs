using AutoMapper;
using ClinicAppointment.DTOs;
using ClinicAppointment.Models;

namespace ClinicAppointment.Mappings
{
    public class UserMappingProfile : Profile
    {
        public UserMappingProfile()
        {
            // Mapping User -> UserDto
            CreateMap<User, UserDto>();

            // Mapping UserCreateDto -> User (bỏ qua PasswordHash vì hash separate)
            CreateMap<UserCreateDto, User>()
                .ForMember(dest => dest.PasswordHash, opt => opt.Ignore());

            // Mapping UserUpdateDto -> User
            CreateMap<UserUpdateDto, User>();
        }
    }
}
