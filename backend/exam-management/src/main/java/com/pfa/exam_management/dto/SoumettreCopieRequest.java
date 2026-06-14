package com.pfa.exam_management.dto;

import lombok.Data;

import java.util.List;

@Data
public class SoumettreCopieRequest {
    private Long examenId;
    private List<ReponseSoumissionDto> reponses;
}
