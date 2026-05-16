export const otpTemplate = (
  otp: number,
  userName: string,
  title: string | undefined,
): string => {
  return `
    <div style="font-family: Helvetica,Arial,sans-serif; min-width:1000px; overflow:auto; line-height:2">
      <div style="margin:50px auto; width:70%; padding:20px 0">
        <div style="border-bottom:1px solid #eee">
          <a href="" style="font-size:1.4em; color: #00466a; text-decoration:none; font-weight:600">Social App</a>
        </div>
        <p style="font-size:1.1em">أهلاً ${userName}،</p>
        <p>Social_App شكراً لاختيارك تطبيق  استخدم الرمز التالي لإتمام عملية التحقق. الرمز صالح لمدة 10 دقائق فقط:</p>
        <h2 style="background: #00466a; margin: 0 auto; width: max-content; padding: 0 10px; color: #fff; border-radius: 4px;">
          ${title}:  ${otp}
        </h2>
        <p style="font-size:0.9em;">تحياتنا،<br />Social_App فريق عمل</p>
        <hr style="border:none; border-top:1px solid #eee" />
        <div style="float:right; padding:8px 0; color:#aaa; font-size:0.8em; line-height:1; font-weight:300">
          <p>Social Inc</p>
          <p>Cairo, Egypt</p>
        </div>
      </div>
    </div>
  `;
};
