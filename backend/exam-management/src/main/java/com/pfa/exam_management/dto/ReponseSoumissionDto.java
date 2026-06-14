package com.pfa.exam_management.dto;

import lombok.Data;

@Data
public class ReponseSoumissionDto {
    private Long questionId;
    private Long reponseChoisieId;
    private String texteLibre;
}
