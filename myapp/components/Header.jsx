function Header() {
    return (
        <div>
            <table border={1} bgcolor="limegreen" cellSpacing={5} cellPadding={5}>
                <caption>Danh sách nhân viên</caption>
                <tr>
                    <th>Mã</th>
                    <th>Họ tên</th>
                    <th>Địa chỉ</th>
                </tr>
                <tr>
                    <td rowSpan={2}>1</td>
                    <td>Mai Ngọc</td>
                    <td colSpan={2}>Settle</td>
                </tr>
                <tr>
                    <td>2</td>
                    <td>Tiểu Vy</td>
                    <td>Texas</td>
                </tr>
                <tr>
                    <td>3</td>
                    <td>Đặng Thu Thảo</td>
                    <td>Miami</td>
                </tr>
                <tr>
                    <td>4</td>
                    <td>Nguyễn Trần Khánh Vân</td>
                    <td>Paris</td>
                </tr>
            </table>
        </div>
    );
}
export default Header;