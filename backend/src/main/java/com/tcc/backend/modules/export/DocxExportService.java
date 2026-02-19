package com.tcc.backend.modules.export;

import com.tcc.backend.modules.project.Project;
import com.tcc.backend.modules.project.ProjectSection;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.xwpf.usermodel.*;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTSectPr;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTPageSz;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.math.BigInteger;

@Service
@Slf4j
public class DocxExportService {

    public byte[] export(Project project) {
        try (XWPFDocument document = new XWPFDocument()) {
            // Set A4 page size
            CTSectPr sectPr = document.getDocument().getBody().addNewSectPr();
            CTPageSz pageSize = sectPr.addNewPgSz();
            pageSize.setW(BigInteger.valueOf(11906)); // A4 width in twips
            pageSize.setH(BigInteger.valueOf(16838)); // A4 height in twips

            // Title
            XWPFParagraph titlePara = document.createParagraph();
            titlePara.setAlignment(ParagraphAlignment.CENTER);
            titlePara.setSpacingAfter(400);
            XWPFRun titleRun = titlePara.createRun();
            titleRun.setText(project.getTitle());
            titleRun.setBold(true);
            titleRun.setFontSize(24);
            titleRun.setFontFamily("Times New Roman");

            // Theme
            XWPFParagraph themePara = document.createParagraph();
            themePara.setAlignment(ParagraphAlignment.CENTER);
            themePara.setSpacingAfter(200);
            XWPFRun themeRun = themePara.createRun();
            themeRun.setText("Tema: " + project.getTheme());
            themeRun.setFontSize(14);
            themeRun.setFontFamily("Times New Roman");

            // Advisor & Institution
            XWPFParagraph infoPara = document.createParagraph();
            infoPara.setAlignment(ParagraphAlignment.CENTER);
            infoPara.setSpacingAfter(600);
            XWPFRun infoRun = infoPara.createRun();
            infoRun.setText("Orientador: " + project.getAdvisor());
            infoRun.addBreak();
            infoRun.setText("Instituição: " + project.getInstitution());
            infoRun.setFontSize(12);
            infoRun.setFontFamily("Times New Roman");

            // Page break after cover
            XWPFParagraph breakPara = document.createParagraph();
            breakPara.setPageBreak(true);

            // Sections
            for (ProjectSection section : project.getSections()) {
                // Section title
                XWPFParagraph sectionTitle = document.createParagraph();
                sectionTitle.setStyle("Heading1");
                sectionTitle.setSpacingBefore(400);
                sectionTitle.setSpacingAfter(200);
                XWPFRun sectionRun = sectionTitle.createRun();
                sectionRun.setText(section.getSectionOrder() + ". " + section.getTitle());
                sectionRun.setBold(true);
                sectionRun.setFontSize(16);
                sectionRun.setFontFamily("Times New Roman");

                // Section content
                if (section.getContent() != null && !section.getContent().isEmpty()) {
                    String[] paragraphs = section.getContent().split("\n\n");
                    for (String paraText : paragraphs) {
                        XWPFParagraph contentPara = document.createParagraph();
                        contentPara.setAlignment(ParagraphAlignment.BOTH);
                        contentPara.setSpacingAfter(100);
                        contentPara.setIndentationFirstLine(709); // 1.25cm indent

                        XWPFRun contentRun = contentPara.createRun();
                        contentRun.setText(paraText.trim());
                        contentRun.setFontSize(12);
                        contentRun.setFontFamily("Times New Roman");
                    }
                }
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            document.write(out);
            return out.toByteArray();

        } catch (Exception e) {
            log.error("Erro ao gerar DOCX", e);
            throw new RuntimeException("Erro ao gerar DOCX: " + e.getMessage());
        }
    }
}
