using AutoMapper;
using ClinicAppointment.DTOs.Patients;
using ClinicAppointment.Models;

namespace ClinicAppointment.Mappings
{
    public class PatientMappingProfile : Profile
    {
        public PatientMappingProfile()
        {
            // =========================
            // Map Patient -> PatientDto
            // =========================
            CreateMap<Patient, PatientDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.PatientId))
                .ForMember(dest => dest.FullName, opt => opt.MapFrom(src => src.User.Fullname))
                .ForMember(dest => dest.Email, opt => opt.MapFrom(src => src.User.Email))
                .ForMember(dest => dest.Phone, opt => opt.MapFrom(src => src.User.Phone))
                .ForMember(dest => dest.Dob, opt => opt.MapFrom(src => src.Dob))
                .ForMember(dest => dest.Address, opt => opt.MapFrom(src => src.Address))
                .ForMember(dest => dest.GenderId, opt => opt.MapFrom(src => src.User.GenderId))
                .ForMember(dest => dest.Gender, opt => opt.MapFrom(src => src.User.Gender != null ? src.User.Gender.Name : null));

            // =========================
            // Map PatientUpdateDto -> Patient
            // =========================
            // Chỉ map field có giá trị, không tạo User mới
            CreateMap<PatientUpdateDto, Patient>()
                .ForMember(dest => dest.User, opt => opt.Ignore())
                .ForAllMembers(opt => opt.Condition((src, dest, value) => value != null));
        }
    }
}
