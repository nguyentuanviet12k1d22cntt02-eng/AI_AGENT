lucide.createIcons();

    let tableData = [...EnterpriseDataset.tableRows];
    let filteredData = [...EnterpriseDataset.tableRows];
    let currentPage = 1;
    const pageSize = 7;

    function render() {
      const tbody = document.getElementById('table-body');
      const start = (currentPage - 1) * pageSize;
      const end = start + pageSize;
      const pageRows = filteredData.slice(start, end);

      if (pageRows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:32px; color:#94a3b8;">Không tìm thấy bản ghi phù hợp</td></tr>`;
      } else {
        tbody.innerHTML = pageRows.map(r => {
          let statusClass = 'status-completed';
          if (r.status === 'Đang thực hiện') statusClass = 'status-in-progress';
          else if (r.status === 'Chờ duyệt') statusClass = 'status-pending';
          else if (r.status === 'Trễ hạn') statusClass = 'status-delayed';

          return `
            <tr>
              <td style="font-weight:700; color:#2563eb;">${r.id}</td>
              <td style="font-weight:600; color:#0f172a;">${r.customer}</td>
              <td>${r.department}</td>
              <td style="color:#64748b;">${r.manager}</td>
              <td style="font-weight:700; color:#0f172a;">${formatVND(r.value)}</td>
              <td>${r.date}</td>
              <td><span class="status-pill ${statusClass}">${r.status}</span></td>
            </tr>
          `;
        }).join('');
      }

      // Pagination
      const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
      document.getElementById('page-info').textContent = `Hiển thị ${start + 1} - ${Math.min(end, filteredData.length)} của ${filteredData.length} bản ghi`;
      
      let paginationHtml = `<button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="goPage(${currentPage - 1})">Trước</button>`;
      for (let i = 1; i <= totalPages; i++) {
        paginationHtml += `<button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="goPage(${i})">${i}</button>`;
      }
      paginationHtml += `<button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="goPage(${currentPage + 1})">Sau</button>`;
      document.getElementById('page-controls').innerHTML = paginationHtml;
    }

    function goPage(p) {
      const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
      if (p < 1 || p > totalPages) return;
      currentPage = p;
      render();
    }

    document.getElementById('table-search').addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase().trim();
      if (!term) filteredData = [...tableData];
      else {
        filteredData = tableData.filter(r => 
          r.id.toLowerCase().includes(term) ||
          r.customer.toLowerCase().includes(term) ||
          r.department.toLowerCase().includes(term) ||
          r.manager.toLowerCase().includes(term)
        );
      }
      currentPage = 1;
      render();
    });

    function downloadSampleExcel() {
      const wb = XLSX.utils.book_new();
      const wsData = [
        ['Mã Hợp Đồng', 'Khách Hàng', 'Khối Phòng Ban', 'Phụ Trách', 'Giá Trị (VNĐ)', 'Ngày Ký', 'Trạng Thái'],
        ['HD-2026-001', 'Tập đoàn Điện Lực Quốc Gia', 'Khối Doanh Nghiệp', 'Trần Minh Đức', 2400000000, '2026-11-01', 'Hoàn thành'],
        ['HD-2026-002', 'Ngân hàng Phát Triển Á Châu', 'Giải Pháp SaaS', 'Nguyễn Bích Ngọc', 1350000000, '2026-11-02', 'Đang thực hiện'],
        ['HD-2026-003', 'Công ty Cổ Phần Hàng Không Sky', 'Khối Tư Vấn', 'Lê Hoàng Nam', 920000000, '2026-11-03', 'Hoàn thành']
      ];
      const ws = XLSX.utils.aoa_to_sheet(wsData);
      XLSX.utils.book_append_sheet(wb, ws, 'Mau_Hop_Dong');
      XLSX.writeFile(wb, 'Mau_Bao_Cao_Hop_Dong.xlsx');
      showToast('Đã tải xuống file mẫu thành công!');
    }

    function exportToExcel() {
      const exportData = filteredData.map(r => ({
        'Mã Hợp Đồng': r.id,
        'Khách Hàng': r.customer,
        'Khối Phòng Ban': r.department,
        'Người Phụ Trách': r.manager,
        'Giá Trị (VNĐ)': r.value,
        'Ngày Ký': r.date,
        'Trạng Thái': r.status
      }));
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Du_Lieu_Hop_Dong');
      XLSX.writeFile(wb, `Bao_Cao_Excel_${new Date().toISOString().slice(0,10)}.xlsx`);
      showToast('Đã xuất toàn bộ bảng ra file Excel!');
    }

    document.getElementById('excel-file-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(evt) {
        try {
          const data = new Uint8Array(evt.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
          const rows = json.slice(1).filter(r => r && r.length > 0);
          const parsed = rows.map((r, idx) => ({
            id: r[0] || `EX-${idx + 1}`,
            customer: r[1] || 'Khách hàng đối tác',
            department: r[2] || 'Khối Kinh Doanh',
            manager: r[3] || 'Quản lý dự án',
            value: Number(r[4]) || 500000000,
            date: r[5] || '2026-11-04',
            status: r[6] || 'Hoàn thành'
          }));
          tableData = parsed;
          filteredData = parsed;
          currentPage = 1;
          render();
          showToast(`Đã nhập thành công ${parsed.length} dòng từ "${file.name}"!`);
        } catch (err) {
          showToast('Lỗi khi đọc file Excel: ' + err.message);
        }
      };
      reader.readAsArrayBuffer(file);
    });

    function showToast(msg) {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.innerHTML = `<i data-lucide="check-circle" style="color:#10b981; width:18px; height:18px;"></i><span>${msg}</span>`;
      container.appendChild(toast);
      lucide.createIcons();
      setTimeout(() => { toast.remove(); }, 3200);
    }

    render();
