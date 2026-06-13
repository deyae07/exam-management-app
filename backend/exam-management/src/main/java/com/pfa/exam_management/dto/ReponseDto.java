package com.pfa.exam_management.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReponseDto {
    private String contenu;
    private boolean correcte;
}
