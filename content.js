// content.js

function init() {
    // Observe for new responses
    const observer = new MutationObserver((mutations) => {
        injectButtons();
    });
    
    observer.observe(document.body, { childList: true, subtree: true });
    
    // Initial injection
    injectButtons();
}

function injectButtons() {
    // Target the specific copy button used in model responses
    // Based on HTML analysis: <copy-button> contains the copy button
    const copyButtons = document.querySelectorAll('copy-button');
    
    copyButtons.forEach(copyContainer => {
        // Check if we already injected our button here
        if (copyContainer.dataset.hasGeminiCopyBtn) return;
        
        // Mark as processed
        copyContainer.dataset.hasGeminiCopyBtn = 'true';
        
        const myBtn = document.createElement('button');
        myBtn.className = 'gemini-copy-latex-btn';
        myBtn.innerHTML = `
            <span class="material-icons-outlined" style="font-size: 18px; line-height: 1;">functions</span>
            <span style="font-size: 12px; line-height: 1;">公式</span>
        `;
        myBtn.title = "复制公式";
        
        myBtn.style.display = 'inline-flex';
        myBtn.style.alignItems = 'center';
        myBtn.style.justifyContent = 'center';
        myBtn.style.gap = '4px';
        myBtn.style.border = '1px solid #e0e0e0';
        myBtn.style.backgroundColor = '#f8f9fa';
        myBtn.style.color = '#3c4043';
        myBtn.style.borderRadius = '999px';
        myBtn.style.cursor = 'pointer';
        myBtn.style.marginLeft = '4px';
        myBtn.style.padding = '4px 8px';
        myBtn.style.height = '28px';
        myBtn.style.fontFamily = '"Google Sans", Roboto, Arial, sans-serif';
        myBtn.style.boxShadow = '0 1px 1px rgba(60,64,67,0.12)';
        myBtn.style.transition = 'background-color 0.2s, border-color 0.2s, color 0.2s, box-shadow 0.2s';
        
        myBtn.onmouseover = () => {
            myBtn.style.backgroundColor = '#eef3fd';
            myBtn.style.borderColor = '#d2e3fc';
            myBtn.style.color = '#1a73e8';
            myBtn.style.boxShadow = '0 1px 2px rgba(60,64,67,0.2)';
        };
        myBtn.onmouseout = () => {
            myBtn.style.backgroundColor = '#f8f9fa';
            myBtn.style.borderColor = '#e0e0e0';
            myBtn.style.color = '#3c4043';
            myBtn.style.boxShadow = '0 1px 1px rgba(60,64,67,0.12)';
        };
        
        myBtn.onclick = (e) => {
            e.stopPropagation();
            handleSingleCopy(myBtn, copyContainer);
        };
        
        // Insert after the existing copy button container
        // copyContainer is the <copy-button> element
        if (copyContainer.parentNode) {
            copyContainer.parentNode.insertBefore(myBtn, copyContainer.nextSibling);
        }
    });
}

function handleSingleCopy(btn, originNode) {
    // Traverse up to find the model response container
    // Structure: <model-response> ... <message-actions> ... <copy-button>
    const modelResponse = originNode.closest('model-response');
    
    if (!modelResponse) {
        showFeedback(btn, 'Error');
        console.error('Could not find parent model-response');
        return;
    }

    // Find the markdown content container
    // Based on HTML: <div class="markdown ...">
    const markdownDiv = modelResponse.querySelector('.markdown');
    
    if (!markdownDiv) {
        showFeedback(btn, 'No content');
        return;
    }

    const text = parseContent(markdownDiv);
    
    navigator.clipboard.writeText(text).then(() => {
        showFeedback(btn, 'Copied!');
    }).catch(err => {
        console.error('Failed to copy: ', err);
        showFeedback(btn, 'Failed');
    });
}

function showFeedback(btn, message) {
    // If it's a short message like 'Copied!', maybe just change icon color or show a small tooltip
    // But since we removed text, we can't easily replace innerText without changing size.
    // Let's use a temporary color change + icon change.
    
    const iconSpan = btn.querySelector('.material-icons-outlined');
    const originalIcon = iconSpan.innerText;
    
    if (message.includes('Copied')) {
        iconSpan.innerText = 'check'; // Change to checkmark
        btn.style.color = '#137333'; // Green
    } else {
        iconSpan.innerText = 'error'; // Change to error
        btn.style.color = '#d93025'; // Red
    }
    
    setTimeout(() => {
        iconSpan.innerText = originalIcon;
        btn.style.color = '#5f6368';
    }, 2000);
}

function sanitizeTextUnderscore(formula) {
    return formula.replace(/\\text\{([\s\S]*?)\}/g, (_, inner) => `\\text{${inner.replace(/_/g, ' ')}}`);
}

function parseContent(element) {
    // Clone to not mess up UI
    const clone = element.cloneNode(true);
    
    // 0. Remove UI elements that might be inside (though usually action bar is outside markdown div)
    // Just in case
    const junkSelectors = [
        'button', 
        'mat-icon', 
        '.action-button', 
        'source-footnote', 
        'sources-carousel-inline'
    ];
    
    junkSelectors.forEach(sel => {
        clone.querySelectorAll(sel).forEach(el => el.remove());
    });

    // 1. Handle Block Math
    const mathBlocks = clone.querySelectorAll('.math-block');
    mathBlocks.forEach(block => {
        let formula = block.getAttribute('data-math');
        if (formula) {
            // 1. Merge multiline latex to single line (replace newlines with space)
            // 2. Trim extra spaces
            formula = formula.replace(/\s+/g, ' ').trim();
            formula = sanitizeTextUnderscore(formula);
            
            // Format for Feishu/Markdown:
            // $$ ... $$ on its own line ensures centering in many renderers
            // We add newlines around it to force block structure
            block.textContent = '\n\n$$ ' + formula + ' $$\n\n';
        }
    });
    
    // 2. Handle Inline Math
    const mathInlines = clone.querySelectorAll('.math-inline');
    mathInlines.forEach(span => {
        let formula = span.getAttribute('data-math');
        if (formula) {
            // Fix: remove newlines in inline formulas too to prevent breakage
            formula = formula.replace(/\s+/g, ' ').trim();
            formula = sanitizeTextUnderscore(formula);
            span.textContent = '$$ ' + formula + ' $$';
        }
    });

    // 3. Handle Code Blocks
    const codeBlocks = clone.querySelectorAll('code, pre');
    codeBlocks.forEach(block => {
        if (block.tagName.toLowerCase() === 'pre') {
             block.textContent = '\n```\n' + block.textContent + '\n```\n';
        } 
        else if (block.tagName.toLowerCase() === 'code') {
             if (block.parentElement.tagName.toLowerCase() !== 'pre') {
                 block.textContent = '`' + block.textContent + '`';
             }
        }
    });
    
    let text = extractText(clone);

    text = text.replace(/(^|\n)(\s*[-*]|\s*\d+\.)\s*\n\s*/g, '$1$2 ');
    text = text.replace(/\$\$([\s\S]*?)\$\$/g, (m, inner) => {
        const cleaned = sanitizeTextUnderscore(inner.replace(/\s+/g, ' ').trim());
        return `$$ ${cleaned} $$`;
    });
    
    // Remove all double asterisks (bold markers)
    text = text.replace(/\*\*/g, '');

    text = text.split('\n').map(line => line.trimRight()).filter(line => line.trim().length > 0).join('\n');

    return text.trim();
}

function extractText(node) {
    if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent;
    }
    
    if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.getAttribute('aria-hidden') === 'true' || node.style.display === 'none') {
            return '';
        }

        const tagName = node.tagName.toLowerCase();
        let text = '';
        
        if (tagName === 'p') {
            text += '\n' + getChildrenText(node) + '\n\n';
        } else if (tagName === 'h1') {
            text += '\n# ' + getChildrenText(node) + '\n\n';
        } else if (tagName === 'h2') {
            text += '\n## ' + getChildrenText(node) + '\n\n';
        } else if (tagName === 'h3') {
            text += '\n### ' + getChildrenText(node) + '\n\n';
        } else if (tagName === 'li') {
            text += '\n- ' + getChildrenText(node);
        } else if (tagName === 'ul' || tagName === 'ol') {
            text += '\n' + getChildrenText(node) + '\n';
        } else if (tagName === 'br') {
            text += '\n';
        } else if (tagName === 'strong' || tagName === 'b') {
             text += getChildrenText(node);
        } else if (tagName === 'em' || tagName === 'i') {
             text += '*' + getChildrenText(node) + '*';
        } else {
            text += getChildrenText(node);
        }
        
        return text;
    }
    
    return '';
}

function getChildrenText(node) {
    let text = '';
    node.childNodes.forEach(child => {
        text += extractText(child);
    });
    return text;
}

// Start
init();
