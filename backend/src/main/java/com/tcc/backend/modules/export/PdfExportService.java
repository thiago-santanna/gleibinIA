package com.tcc.backend.modules.export;

import com.tcc.backend.modules.project.Project;
import com.tcc.backend.modules.project.ProjectSection;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;

@Service
@Slf4j
public class PdfExportService {

    public byte[] export(Project project) {
        try (PDDocument document = new PDDocument()) {
            // Title page
            PDPage titlePage = new PDPage(PDRectangle.A4);
            document.addPage(titlePage);

            try (PDPageContentStream cs = new PDPageContentStream(document, titlePage)) {
                PDType1Font titleFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
                PDType1Font normalFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA);

                float y = 700;
                cs.beginText();
                cs.setFont(titleFont, 20);
                cs.newLineAtOffset(72, y);
                cs.showText(project.getTitle());
                cs.endText();

                y -= 40;
                cs.beginText();
                cs.setFont(normalFont, 14);
                cs.newLineAtOffset(72, y);
                cs.showText("Tema: " + project.getTheme());
                cs.endText();

                y -= 30;
                cs.beginText();
                cs.setFont(normalFont, 12);
                cs.newLineAtOffset(72, y);
                cs.showText("Orientador: " + project.getAdvisor());
                cs.endText();

                y -= 20;
                cs.beginText();
                cs.setFont(normalFont, 12);
                cs.newLineAtOffset(72, y);
                cs.showText("Instituicao: " + project.getInstitution());
                cs.endText();
            }

            // Content pages
            for (ProjectSection section : project.getSections()) {
                PDPage page = new PDPage(PDRectangle.A4);
                document.addPage(page);

                try (PDPageContentStream cs = new PDPageContentStream(document, page)) {
                    PDType1Font sectionFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
                    PDType1Font contentFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA);

                    float y = 750;
                    cs.beginText();
                    cs.setFont(sectionFont, 16);
                    cs.newLineAtOffset(72, y);
                    cs.showText(section.getSectionOrder() + ". " + section.getTitle());
                    cs.endText();

                    if (section.getContent() != null && !section.getContent().isEmpty()) {
                        y -= 30;
                        cs.beginText();
                        cs.setFont(contentFont, 12);
                        cs.setLeading(16f);
                        cs.newLineAtOffset(72, y);

                        String[] lines = section.getContent().split("\n");
                        for (String line : lines) {
                            // Simple word wrap at 80 chars
                            while (line.length() > 80) {
                                int breakPoint = line.lastIndexOf(' ', 80);
                                if (breakPoint == -1) breakPoint = 80;
                                cs.showText(line.substring(0, breakPoint));
                                cs.newLine();
                                line = line.substring(breakPoint).trim();
                            }
                            cs.showText(line);
                            cs.newLine();
                        }
                        cs.endText();
                    }
                }
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            document.save(out);
            return out.toByteArray();

        } catch (Exception e) {
            log.error("Erro ao gerar PDF", e);
            throw new RuntimeException("Erro ao gerar PDF: " + e.getMessage());
        }
    }
}
