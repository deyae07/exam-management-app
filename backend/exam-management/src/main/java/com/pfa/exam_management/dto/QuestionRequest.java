package com.pfa.exam_management.dto;

import com.pfa.exam_management.model.TypeQuestion;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuestionRequest {
    private Long examenId;
    private String contenu;
    private TypeQuestion type;
    private float note;
    private int ordre;
    private List<ReponseDto> reponses = new ArrayList<>();
}
