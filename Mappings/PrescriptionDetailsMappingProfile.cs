using AutoMapper;
using ClinicAppointment.Models;
using ClinicAppointment.DTOs.PrescriptionDetails;

namespace ClinicAppointment.Mappings
{
    public class PrescriptionDetailsMappingProfile : Profile
    {
        public PrescriptionDetailsMappingProfile()
        {
            CreateMap<PrescriptionDetails, PrescriptionDetailsDto>().ReverseMap();
            CreateMap<PrescriptionDetailsCreateDto, PrescriptionDetails>();
            CreateMap<PrescriptionDetailsUpdateDto, PrescriptionDetails>();
        }
    }
}
