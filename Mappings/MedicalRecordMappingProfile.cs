using AutoMapper;
using ClinicAppointment.Models;
using ClinicAppointment.DTOs.MedicalRecords;

namespace ClinicAppointment.Mappings
{
    public class MedicalRecordMappingProfile : Profile
    {
        public MedicalRecordMappingProfile()
        {
            // Model -> DTO
            CreateMap<MedicalRecord, MedicalRecordDto>()
                .ForMember(dest => dest.PatientName, opt => opt.MapFrom(src => src.Patient.User.Fullname))
                .ForMember(dest => dest.DoctorName, opt => opt.MapFrom(src => src.Doctor.User.Fullname))
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => src.CreateAt))
                .ForMember(dest => dest.Notes, opt => opt.MapFrom(src => src.Note));

            // DTO -> Model
            CreateMap<MedicalRecordDto, MedicalRecord>()
                .ForMember(dest => dest.CreateAt, opt => opt.MapFrom(src => src.CreatedAt))
                .ForMember(dest => dest.Note, opt => opt.MapFrom(src => src.Notes));

            // Create DTO -> Model
            CreateMap<MedicalRecordCreateDto, MedicalRecord>()
                .ForMember(dest => dest.CreateAt, opt => opt.MapFrom(src => DateTime.UtcNow))
                .ForMember(dest => dest.UpdateAt, opt => opt.MapFrom(src => DateTime.UtcNow));

            // Update DTO -> Model
            CreateMap<MedicalRecordUpdateDto, MedicalRecord>()
                .ForMember(dest => dest.UpdateAt, opt => opt.MapFrom(src => DateTime.UtcNow));
        }
    }
}
