using AutoMapper;
using ClinicAppointment.Models;
using ClinicAppointment.DTOs.Schedules;

namespace ClinicAppointment.Mappings
{
    public class ScheduleMappingProfile : Profile
    {
        public ScheduleMappingProfile()
        {
            CreateMap<Schedule, ScheduleDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.ScheduleId))
                .ForMember(dest => dest.DoctorName, opt => opt.MapFrom(src => src.Doctor.User.Fullname));

            CreateMap<ScheduleCreateDto, Schedule>();
            CreateMap<ScheduleUpdateDto, Schedule>();
        }
    }
}
