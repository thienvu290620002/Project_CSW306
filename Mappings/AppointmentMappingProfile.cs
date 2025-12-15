using AutoMapper;
using ClinicAppointment.Models;
using ClinicAppointment.DTOs.Appointments;

namespace ClinicAppointment.Mappings
{
    public class AppointmentMappingProfile : Profile
    {
        public AppointmentMappingProfile()
        {
            CreateMap<Appointment, AppointmentDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.AppointmentId))
                .ForMember(dest => dest.DoctorName, opt => opt.MapFrom(src => src.Doctor.User.Fullname))
                .ForMember(dest => dest.PatientName, opt => opt.MapFrom(src => src.Patient.User.Fullname));

            CreateMap<AppointmentDto, Appointment>();
            CreateMap<AppointmentCreateDto, Appointment>();

            CreateMap<AppointmentUpdateDto, Appointment>()
                .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));
        }
    }
}
